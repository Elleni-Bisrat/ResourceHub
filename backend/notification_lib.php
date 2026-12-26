<?php
require_once __DIR__ . '/admin_auth.php';

function notify_json_error($status, $message) {
    admin_json($status, ['error' => $message]);
}

function notify_read_json_body() {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        notify_json_error(400, 'Invalid JSON body');
    }
    return $data;
}

function notify_validate_type($type) {
    $type = trim((string)$type);
    if ($type === '') return 'announcement';
    if (!preg_match('/^[a-z0-9_.-]{1,50}$/i', $type)) {
        notify_json_error(400, 'Invalid notification type');
    }
    return strtolower($type);
}

function notify_validate_title($title) {
    $title = trim((string)$title);
    if ($title === '' || mb_strlen($title) > 255) {
        notify_json_error(400, 'Title is required and must be 255 characters or fewer');
    }
    return $title;
}

function notify_validate_message($message) {
    $message = trim((string)$message);
    if ($message === '' || mb_strlen($message) > 2000) {
        notify_json_error(400, 'Message is required and must be 2000 characters or fewer');
    }
    return $message;
}

function notify_validate_link($link) {
    if ($link === null || $link === '') return null;
    $link = trim((string)$link);
    if (mb_strlen($link) > 500) {
        notify_json_error(400, 'Link is too long');
    }
    if (!preg_match('#^(/[A-Za-z0-9/_\-.?=&%]*)$#', $link)) {
        notify_json_error(400, 'Link must be a relative in-app path');
    }
    return $link;
}

function notify_validate_year($year) {
    $year = trim((string)$year);
    if ($year === '' || !preg_match('/^[1-9]$/', $year)) {
        notify_json_error(400, 'Academic year must be a single digit from 1 to 9');
    }
    return $year;
}

function notify_user_exists($conn, $userId) {
    $stmt = $conn->prepare('SELECT id, role FROM login WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    return $row ?: null;
}

function notify_resolve_recipient_ids($conn, $targetType, $targetYear = null, $targetUserId = null) {
    $ids = [];

    if ($targetType === 'all') {
        $res = $conn->query("SELECT id FROM login WHERE role = 'student'");
        while ($row = $res->fetch_assoc()) $ids[] = (int)$row['id'];
        return $ids;
    }

    if ($targetType === 'year') {
        $year = notify_validate_year($targetYear);
        $col = $conn->query("SHOW COLUMNS FROM login LIKE 'year'");
        $hasYear = $col && $col->num_rows > 0;
        if ($col) $col->close();
        if (!$hasYear) {
            notify_json_error(409, 'Year targeting is unavailable because login.year is not configured');
        }
        $stmt = $conn->prepare("SELECT id FROM login WHERE role = 'student' AND year = ?");
        $stmt->bind_param('s', $year);
        $stmt->execute();
        $res = $stmt->get_result();
        while ($row = $res->fetch_assoc()) $ids[] = (int)$row['id'];
        $stmt->close();
        return $ids;
    }

    if ($targetType === 'user') {
        $uid = filter_var($targetUserId, FILTER_VALIDATE_INT);
        if (!$uid || $uid < 1) notify_json_error(400, 'Valid target_user_id is required');
        $user = notify_user_exists($conn, (int)$uid);
        if (!$user) notify_json_error(404, 'Target user not found');
        return [(int)$user['id']];
    }

    notify_json_error(400, 'Invalid target type');
}

function notify_insert_notification($conn, array $payload, array $recipientIds) {
    $recipientIds = array_values(array_unique(array_map('intval', $recipientIds)));
    $recipientIds = array_values(array_filter($recipientIds, fn($id) => $id > 0));
    if (empty($recipientIds)) {
        return ['notification_id' => null, 'recipients' => 0];
    }

    $conn->begin_transaction();
    try {
        $stmt = $conn->prepare('INSERT INTO notifications (type, title, message, link_url, target_type, target_year, resource_kind, resource_id, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $type = $payload['type'];
        $title = $payload['title'];
        $message = $payload['message'];
        $link = $payload['link_url'] ?? null;
        $targetType = $payload['target_type'];
        $targetYear = $payload['target_year'] ?? null;
        $resourceKind = $payload['resource_kind'] ?? null;
        $resourceId = $payload['resource_id'] ?? null;
        $createdBy = $payload['created_by'] ?? null;
        $stmt->bind_param('sssssssii', $type, $title, $message, $link, $targetType, $targetYear, $resourceKind, $resourceId, $createdBy);
        if (!$stmt->execute()) {
            throw new RuntimeException('Failed to create notification');
        }
        $notificationId = (int)$conn->insert_id;
        $stmt->close();

        $stmt = $conn->prepare('INSERT IGNORE INTO notification_recipients (notification_id, user_id) VALUES (?, ?)');
        $uid = 0;
        $stmt->bind_param('ii', $notificationId, $uid);
        foreach ($recipientIds as $rid) {
            $uid = (int)$rid;
            if (!$stmt->execute()) {
                throw new RuntimeException('Failed to attach notification recipient');
            }
        }
        $stmt->close();

        $conn->commit();
        return ['notification_id' => $notificationId, 'recipients' => count($recipientIds)];
    } catch (Throwable $e) {
        $conn->rollback();
        throw $e;
    }
}

function notify_resource_exists($conn, $resourceKind, $resourceId) {
    $stmt = $conn->prepare('SELECT id FROM notifications WHERE resource_kind = ? AND resource_id = ? LIMIT 1');
    $stmt->bind_param('si', $resourceKind, $resourceId);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    return (bool)$row;
}

function notify_emit_resource($conn, $resourceKind, $resourceId, $titleName, $year, $createdBy = null) {
    $resourceKind = $resourceKind === 'handout' ? 'handout' : 'book';
    $resourceId = (int)$resourceId;
    if ($resourceId < 1) return ['notification_id' => null, 'recipients' => 0, 'skipped' => 'invalid_resource'];

    // Avoid duplicate notifications for the same resource.
    if (notify_resource_exists($conn, $resourceKind, $resourceId)) {
        return ['notification_id' => null, 'recipients' => 0, 'skipped' => 'duplicate'];
    }

    $year = trim((string)$year);
    $hasYear = $year !== '' && preg_match('/^[1-9]$/', $year);
    $label = $resourceKind === 'handout' ? 'New handout' : 'New book';
    $title = $label . ' available';
    $safeName = trim((string)$titleName);
    if ($safeName === '') $safeName = $resourceKind;
    $message = $hasYear
        ? ($label . " uploaded for Year {$year}: " . $safeName)
        : ($label . ' uploaded: ' . $safeName);

    $link = $resourceKind === 'handout' ? '/Handouts' : '/Books';
    $payload = [
        'type' => $resourceKind === 'handout' ? 'new_handout' : 'new_book',
        'title' => $title,
        'message' => mb_substr($message, 0, 2000),
        'link_url' => $link,
        'target_type' => $hasYear ? 'year' : 'all',
        'target_year' => $hasYear ? $year : null,
        'resource_kind' => $resourceKind,
        'resource_id' => $resourceId,
        'created_by' => $createdBy,
    ];

    $recipientIds = notify_resolve_recipient_ids($conn, $payload['target_type'], $payload['target_year'], null);
    if (empty($recipientIds)) {
        return ['notification_id' => null, 'recipients' => 0, 'skipped' => 'no_recipients'];
    }

    return notify_insert_notification($conn, $payload, $recipientIds);
}

function notify_format_row(array $row) {
    return [
        'recipient_id' => (int)$row['recipient_id'],
        'notification_id' => (int)$row['notification_id'],
        'type' => $row['type'],
        'title' => $row['title'],
        'message' => $row['message'],
        'link_url' => $row['link_url'],
        'target_type' => $row['target_type'],
        'target_year' => $row['target_year'] !== null ? (string)$row['target_year'] : null,
        'resource_kind' => $row['resource_kind'],
        'resource_id' => $row['resource_id'] !== null ? (int)$row['resource_id'] : null,
        'is_read' => (int)$row['is_read'] === 1,
        'read_at' => $row['read_at'],
        'created_at' => $row['created_at'],
    ];
}

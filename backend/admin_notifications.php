<?php
require_once __DIR__ . '/notification_lib.php';
admin_session_headers();
$conn = admin_db();
$admin = admin_require($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    notify_json_error(405, 'Method not allowed');
}

$data = notify_read_json_body();
$title = notify_validate_title($data['title'] ?? '');
$message = notify_validate_message($data['message'] ?? '');
$type = notify_validate_type($data['type'] ?? 'announcement');
$link = notify_validate_link($data['link_url'] ?? null);
$targetType = trim((string)($data['target_type'] ?? 'all'));
if (!in_array($targetType, ['all', 'year', 'user'], true)) {
    notify_json_error(400, 'target_type must be one of: all, year, user');
}

$targetYear = null;
$targetUserId = null;
if ($targetType === 'year') {
    $targetYear = notify_validate_year($data['target_year'] ?? '');
} elseif ($targetType === 'user') {
    $targetUserId = filter_var($data['target_user_id'] ?? null, FILTER_VALIDATE_INT);
    if (!$targetUserId || $targetUserId < 1) {
        notify_json_error(400, 'Valid target_user_id is required for user targeting');
    }
}

$recipientIds = notify_resolve_recipient_ids($conn, $targetType, $targetYear, $targetUserId);
if (empty($recipientIds)) {
    notify_json_error(404, 'No recipients matched the selected target');
}

try {
    $result = notify_insert_notification($conn, [
        'type' => $type,
        'title' => $title,
        'message' => $message,
        'link_url' => $link,
        'target_type' => $targetType,
        'target_year' => $targetYear,
        'resource_kind' => null,
        'resource_id' => null,
        'created_by' => (int)$admin['id'],
    ], $recipientIds);
} catch (Throwable $e) {
    notify_json_error(500, 'Failed to create announcement');
}

admin_json(201, [
    'success' => true,
    'notification_id' => $result['notification_id'],
    'recipient_count' => $result['recipients'],
    'target_type' => $targetType,
    'target_year' => $targetYear,
    'target_user_id' => $targetUserId ? (int)$targetUserId : null,
]);

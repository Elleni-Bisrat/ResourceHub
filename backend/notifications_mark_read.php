<?php
require_once __DIR__ . '/notification_lib.php';
admin_session_headers();
$conn = admin_db();
$user = auth_require_user($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    notify_json_error(405, 'Method not allowed');
}

$data = notify_read_json_body();
$recipientId = $data['recipient_id'] ?? ($_GET['id'] ?? null);
$recipientId = filter_var($recipientId, FILTER_VALIDATE_INT);
if (!$recipientId || $recipientId < 1) {
    notify_json_error(400, 'Valid recipient_id is required');
}

$userId = (int)$user['id'];
$stmt = $conn->prepare('SELECT id, is_read FROM notification_recipients WHERE id = ? AND user_id = ? LIMIT 1');
$rid = (int)$recipientId;
$stmt->bind_param('ii', $rid, $userId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row) {
    notify_json_error(404, 'Notification not found');
}

if ((int)$row['is_read'] === 1) {
    admin_json(200, ['success' => true, 'recipient_id' => $rid, 'already_read' => true]);
}

$stmt = $conn->prepare('UPDATE notification_recipients SET is_read = 1, read_at = NOW() WHERE id = ? AND user_id = ? AND is_read = 0');
$stmt->bind_param('ii', $rid, $userId);
$stmt->execute();
$affected = $stmt->affected_rows;
$stmt->close();

admin_json(200, ['success' => true, 'recipient_id' => $rid, 'updated' => $affected > 0]);

<?php
require_once __DIR__ . '/notification_lib.php';
admin_session_headers();
$conn = admin_db();
$user = auth_require_user($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    notify_json_error(405, 'Method not allowed');
}

$userId = (int)$user['id'];
$stmt = $conn->prepare('SELECT COUNT(*) AS unread_count FROM notification_recipients WHERE user_id = ? AND is_read = 0');
$stmt->bind_param('i', $userId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

admin_json(200, ['unread_count' => (int)($row['unread_count'] ?? 0)]);

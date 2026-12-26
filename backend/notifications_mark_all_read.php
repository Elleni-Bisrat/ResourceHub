<?php
require_once __DIR__ . '/notification_lib.php';
admin_session_headers();
$conn = admin_db();
$user = auth_require_user($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    notify_json_error(405, 'Method not allowed');
}

$userId = (int)$user['id'];
$stmt = $conn->prepare('UPDATE notification_recipients SET is_read = 1, read_at = NOW() WHERE user_id = ? AND is_read = 0');
$stmt->bind_param('i', $userId);
$stmt->execute();
$affected = $stmt->affected_rows;
$stmt->close();

admin_json(200, ['success' => true, 'updated' => (int)$affected]);

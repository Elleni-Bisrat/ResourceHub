<?php
require_once __DIR__ . '/notification_lib.php';
admin_session_headers();
$conn = admin_db();
$user = auth_require_user($conn);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    notify_json_error(405, 'Method not allowed');
}

$page = filter_input(INPUT_GET, 'page', FILTER_VALIDATE_INT);
$limit = filter_input(INPUT_GET, 'limit', FILTER_VALIDATE_INT);
$unreadOnly = isset($_GET['unread_only']) && (string)$_GET['unread_only'] === '1';

if ($page === false || $page === null || $page < 1) $page = 1;
if ($limit === false || $limit === null || $limit < 1) $limit = 20;
if ($limit > 50) $limit = 50;
$offset = ($page - 1) * $limit;

$userId = (int)$user['id'];
$where = 'nr.user_id = ?';
$params = [$userId];
$types = 'i';
if ($unreadOnly) {
    $where .= ' AND nr.is_read = 0';
}

$countSql = "SELECT COUNT(*) AS total FROM notification_recipients nr WHERE $where";
$stmt = $conn->prepare($countSql);
$stmt->bind_param($types, ...$params);
$stmt->execute();
$total = (int)($stmt->get_result()->fetch_assoc()['total'] ?? 0);
$stmt->close();

$sql = "SELECT
            nr.id AS recipient_id,
            nr.is_read,
            nr.read_at,
            nr.created_at AS delivered_at,
            n.id AS notification_id,
            n.type,
            n.title,
            n.message,
            n.link_url,
            n.target_type,
            n.target_year,
            n.resource_kind,
            n.resource_id,
            n.created_at
        FROM notification_recipients nr
        INNER JOIN notifications n ON n.id = nr.notification_id
        WHERE $where
        ORDER BY n.created_at DESC, nr.id DESC
        LIMIT ? OFFSET ?";

$stmt = $conn->prepare($sql);
$types2 = $types . 'ii';
$params2 = array_merge($params, [$limit, $offset]);
$stmt->bind_param($types2, ...$params2);
$stmt->execute();
$res = $stmt->get_result();
$items = [];
while ($row = $res->fetch_assoc()) {
    $items[] = notify_format_row($row);
}
$stmt->close();

$hasMore = ($offset + count($items)) < $total;
admin_json(200, [
    'notifications' => $items,
    'pagination' => [
        'page' => $page,
        'limit' => $limit,
        'total' => $total,
        'has_more' => $hasMore,
    ],
]);

<?php
require_once __DIR__ . '/admin_auth.php';
admin_session_headers();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') admin_json(405, ['error' => 'Method not allowed']);

$conn = admin_db();
$admin = admin_require($conn);

$counts = [];
foreach (['users' => 'login', 'books' => 'books_table', 'handouts' => 'handouts_table'] as $key => $table) {
    $counts[$key] = (int)$conn->query("SELECT COUNT(*) FROM `$table`")->fetch_row()[0];
}

$courses = [];
$seen = [];
$sql = "SELECT year, course_name FROM books_table WHERE course_name IS NOT NULL AND TRIM(course_name) <> ''
        UNION
        SELECT year, course_name FROM handouts_table WHERE course_name IS NOT NULL AND TRIM(course_name) <> ''";
$res = $conn->query($sql);
while ($row = $res->fetch_assoc()) {
    $norm = strtolower(preg_replace('/[^a-z0-9]/', '', $row['course_name']));
    $key = ($row['year'] ?? '') . '|' . $norm;
    if (isset($seen[$key])) continue;
    $seen[$key] = true;
    $courses[] = [
        'course_name' => trim($row['course_name']),
        'year' => $row['year'] ? (string)$row['year'] : '',
    ];
}
usort($courses, fn($a, $b) => [$a['year'], strtolower($a['course_name'])] <=> [$b['year'], strtolower($b['course_name'])]);
$counts['courses'] = count($courses);

$recentUsers = [];
$stmt = $conn->prepare('SELECT id, username, email, role FROM login ORDER BY id DESC LIMIT 5');
$stmt->execute();
$r = $stmt->get_result();
while ($row = $r->fetch_assoc()) {
    $recentUsers[] = [
        'id' => (int)$row['id'],
        'username' => $row['username'],
        'email' => $row['email'],
        'role' => $row['role'],
    ];
}
$stmt->close();

admin_json(200, [
    'admin' => ['id' => (int)$admin['id'], 'username' => $admin['username'], 'email' => $admin['email']],
    'counts' => $counts,
    'courses' => $courses,
    'recent_users' => $recentUsers,
]);

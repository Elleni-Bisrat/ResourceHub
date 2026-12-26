<?php
session_start();

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed_origins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
if (in_array($origin, $allowed_origins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
}
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/pdf_paths.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if (!isset($_SESSION['user_id'])) {
    rh_json_error(401, 'Not authenticated');
}

$db = require __DIR__ . '/db_config.php';
try {
    $conn = new PDO(
        "mysql:host={$db['host']};dbname={$db['dbname']};charset=utf8mb4",
        $db['username'],
        $db['password'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $e) {
    rh_json_error(500, 'Database connection failed');
}

function rh_like_term($text, $spacesAsWildcards = false) {
    $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], (string)$text);
    if ($spacesAsWildcards) {
        $escaped = str_replace(' ', '%', $escaped);
    }
    return '%' . $escaped . '%';
}

function rh_handout_download_path(array $row) {
    return 'download_handout.php?id=' . rawurlencode((string)$row['id'])
        . '&year=' . rawurlencode((string)$row['year']);
}

function rh_handout_payload(array $row) {
    return [
        'id' => (int)$row['id'],
        'file_name' => $row['file_name'],
        'year' => $row['year'],
        'course_name' => $row['course_name'],
        'chapter' => $row['chapter'] !== null ? (int)$row['chapter'] : null,
        'file_size' => (float)$row['file_size'],
        'available' => rh_resolve_pdf_path($row['file_path'], $row['file_name'], 'handouts') !== false,
        'download_url' => rh_handout_download_path($row),
    ];
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $year = isset($_GET['year']) ? trim((string)$_GET['year']) : '';
    $q = isset($_GET['q']) ? trim((string)$_GET['q']) : '';

    if ($year !== '' && !ctype_digit($year)) {
        rh_json_error(400, 'Invalid year');
    }

    $sql = 'SELECT id, file_name, file_path, year, course_name, chapter, file_size FROM handouts_table WHERE 1=1';
    $params = [];

    if ($year !== '') {
        $sql .= ' AND year = ?';
        $params[] = $year;
    }

    if ($q !== '') {
        $like = rh_like_term($q);
        $sql .= " AND (file_name LIKE ? ESCAPE '\\\\' OR course_name LIKE ? ESCAPE '\\\\')";
        $params[] = $like;
        $params[] = $like;
    }

    $sql .= ' ORDER BY course_name ASC, chapter ASC, file_name ASC';

    try {
        $stmt = $conn->prepare($sql);
        $stmt->execute($params);
        $handouts = [];
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            $handouts[] = rh_handout_payload($row);
        }
        echo json_encode(['handouts' => $handouts]);
    } catch (PDOException $e) {
        rh_json_error(500, 'Database error');
    }
    exit();
}

if ($method !== 'POST') {
    rh_json_error(405, 'Method not allowed');
}

$input = file_get_contents('php://input');
if (empty($input)) {
    rh_json_error(400, 'Request body cannot be empty');
}

$data = json_decode($input, true);
if (json_last_error() !== JSON_ERROR_NONE) {
    rh_json_error(400, 'Invalid JSON data');
}

if (!isset($data['course_name']) || trim((string)$data['course_name']) === '') {
    rh_json_error(400, 'Course name is required');
}

$courseName = trim((string)$data['course_name']);
$year = isset($data['year']) ? trim((string)$data['year']) : '';
$chapterNumber = isset($data['chapter']) && $data['chapter'] !== '' ? (int)$data['chapter'] : null;

if ($year !== '' && !ctype_digit($year)) {
    rh_json_error(400, 'Invalid year');
}

try {
    $sql = "SELECT id, file_name, file_path, year, course_name, chapter, file_size
            FROM handouts_table
            WHERE course_name LIKE ? ESCAPE '\\\\'";
    $params = [rh_like_term($courseName, true)];

    if ($chapterNumber !== null) {
        $sql .= ' AND chapter = ?';
        $params[] = $chapterNumber;
    }
    if ($year !== '') {
        $sql .= ' AND year = ?';
        $params[] = $year;
    }

    $sql .= ' ORDER BY chapter ASC, id ASC LIMIT 1';
    $stmt = $conn->prepare($sql);
    $stmt->execute($params);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($row) {
        echo json_encode([
            'success' => true,
            'handout' => rh_handout_payload($row),
            'download_url' => rh_handout_download_path($row),
            'file_name' => $row['file_name'],
        ]);
    } else {
        rh_json_error(404, 'No matching handout found');
    }
} catch (PDOException $e) {
    rh_json_error(500, 'Database error');
}

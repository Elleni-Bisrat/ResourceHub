<?php
session_start();

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed_origins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
if (in_array($origin, $allowed_origins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
}
header("Access-Control-Allow-Methods: GET, OPTIONS");
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/pdf_paths.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    rh_json_error(405, 'Method not allowed');
}

if (!isset($_SESSION['user_id'])) {
    rh_json_error(401, 'Not authenticated');
}

$id = isset($_GET['id']) ? filter_var($_GET['id'], FILTER_VALIDATE_INT) : false;
if ($id === false || $id <= 0) {
    rh_json_error(400, 'Valid handout id is required');
}

$year = isset($_GET['year']) ? trim((string)$_GET['year']) : '';
if ($year !== '' && !ctype_digit($year)) {
    rh_json_error(400, 'Invalid year');
}

$db = require __DIR__ . '/db_config.php';
try {
    $conn = new PDO(
        "mysql:host={$db['host']};dbname={$db['dbname']};charset=utf8mb4",
        $db['username'],
        $db['password'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $sql = 'SELECT file_path, file_name, year FROM handouts_table WHERE id = ?';
    $params = [$id];

    if ($year !== '') {
        $sql .= ' AND year = ?';
        $params[] = $year;
    }

    $sql .= ' LIMIT 1';
    $stmt = $conn->prepare($sql);
    $stmt->execute($params);
    $file = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$file) {
        rh_json_error(404, 'Requested handout is not available');
    }

    $resolvedPath = rh_resolve_pdf_path($file['file_path'], $file['file_name'], 'handouts');
    if ($resolvedPath === false) {
        rh_json_error(404, 'PDF file not found on the server');
    }

    rh_send_pdf($resolvedPath, $file['file_name']);
} catch (PDOException $e) {
    rh_json_error(500, 'Database error');
}

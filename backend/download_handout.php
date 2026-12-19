<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/pdf_paths.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$db = require __DIR__ . '/db_config.php';
$host = $db['host'];
$dbname = $db['dbname'];
$username = $db['username'];
$password = $db['password'];

$id = isset($_GET['id']) ? filter_var($_GET['id'], FILTER_VALIDATE_INT) : false;

if ($id === false || $id <= 0) {
    rh_json_error(400, 'Valid handout id is required');
}

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $stmt = $conn->prepare("SELECT file_path, file_name FROM handouts_table WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $file = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$file) {
        rh_json_error(404, 'Handout not found');
    }

    $resolvedPath = rh_resolve_pdf_path($file['file_path'], $file['file_name'], 'handouts');

    if ($resolvedPath === false) {
        rh_json_error(404, 'PDF file not found');
    }

    rh_send_pdf($resolvedPath, $file['file_name']);
} catch(PDOException $e) {
    rh_json_error(500, 'Database error');
}

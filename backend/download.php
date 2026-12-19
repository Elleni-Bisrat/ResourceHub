<?php
// Enable CORS and error reporting
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/pdf_paths.php';

// Handle OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Database configuration
$db = require __DIR__ . '/db_config.php';
$host = $db['host'];
$dbname = $db['dbname'];
$username = $db['username'];
$password = $db['password'];

// Check for required parameter
$file_name = rh_validate_pdf_name($_GET['file_name'] ?? '');

if ($file_name === false) {
    rh_json_error(400, 'Valid file name is required');
}

try {
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // Get file info
    $stmt = $conn->prepare("SELECT file_path, file_name FROM books_table WHERE file_name = ? LIMIT 1");
    $stmt->execute([$file_name]);
    $file = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$file) {
        rh_json_error(404, 'File not found');
    }

    $resolvedPath = rh_resolve_pdf_path($file['file_path'], $file['file_name'], 'books');

    if ($resolvedPath === false) {
        rh_json_error(404, 'File not found');
    }

    rh_send_pdf($resolvedPath, $file['file_name']);
    
} catch(PDOException $e) {
    rh_json_error(500, 'Database error');
}
?>
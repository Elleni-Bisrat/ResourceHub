<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, DELETE, PUT");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");
error_reporting(E_ALL);
ini_set('display_errors', 0);

require_once __DIR__ . '/pdf_paths.php';

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    header("HTTP/1.1 200 OK");
    exit();
}

// Database connection setup
$db = require __DIR__ . '/db_config.php';
$servername = $db['host'];
$username = $db['username'];
$password = $db['password'];
$dbname = $db['dbname'];

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    rh_json_error(500, 'Database connection failed');
}

// Decode JSON request
$json = file_get_contents('php://input');
$data = json_decode($json, true);

if (!$data || !isset($data['course_name']) || trim((string)$data['course_name']) === '') {
    rh_json_error(400, 'Invalid request data or missing course name');
}

$courseName = trim((string)$data['course_name']);
$chapterNumber = isset($data['chapter']) && $data['chapter'] !== '' ? (int)$data['chapter'] : null;

// Query to fetch handout
$query = "SELECT id, file_path, file_name FROM handouts_table 
          WHERE course_name LIKE CONCAT('%', ?, '%') 
          AND (? IS NULL OR chapter = ?)
          ORDER BY chapter LIMIT 1";

$stmt = $conn->prepare($query);
if (!$stmt) {
    rh_json_error(500, 'Database error');
}

$stmt->bind_param("sii", $courseName, $chapterNumber, $chapterNumber);
if (!$stmt->execute()) {
    rh_json_error(500, 'Database error');
}

$result = $stmt->get_result();
if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();

    $resolvedPath = rh_resolve_pdf_path($row['file_path'], $row['file_name'], 'handouts');

    if ($resolvedPath === false) {
        rh_json_error(404, 'File not found');
    }

    $response = [
        "download_url" => rh_endpoint_url('download_handout.php', [
            'id' => (int)$row['id'],
            'file_name' => $row['file_name']
        ]),
        "file_name" => $row['file_name']
    ];
    echo json_encode($response);
} else {
    rh_json_error(404, 'No matching handout found');
}

$stmt->close();
$conn->close();
?>

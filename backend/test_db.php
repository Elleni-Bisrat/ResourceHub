
<?php
$db = require __DIR__ . '/db_config.php';

$conn = new mysqli(
    $db['host'],
    $db['username'],
    $db['password'],
    $db['dbname']
);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

echo "SUCCESS: PHP connected to MySQL!";

$conn->close();

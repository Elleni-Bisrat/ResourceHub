
<?php

header('Content-Type: application/json; charset=utf-8');

http_response_code(200);

echo json_encode([
    'success' => true,
    'message' => 'ResourceHub API is running.',
    'service' => 'ResourceHub Backend'
]);


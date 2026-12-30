<?php

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/components/common/config.php';
require_once __DIR__ . '/components/common/db.php';

try {
    RH_DB::get()->query('SELECT 1');

    echo json_encode([
        'success' => true,
        'message' => 'MySQL connection successful.'
    ]);
} catch (Throwable $e) {
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Database connection failed.'
    ]);
}

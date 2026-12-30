<?php

$databaseUrl = getenv('DATABASE_URL');

if (!$databaseUrl) {
    die('DATABASE_URL environment variable is missing.');
}

$url = parse_url($databaseUrl);

return [
    'host' => $url['host'],
    'port' => $url['port'] ?? 3306,
    'dbname' => ltrim($url['path'], '/'),
    'username' => urldecode($url['user']),
    'password' => urldecode($url['pass']),
];

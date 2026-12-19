<?php
function rh_normalize_path($path) {
    return preg_replace('#/+#', '/', str_replace('\\', '/', (string)$path));
}

function rh_json_error($status, $message) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode(['error' => $message]);
    exit;
}

function rh_endpoint_url($target, array $params = []) {
    $script = isset($_SERVER['SCRIPT_NAME']) ? rh_normalize_path($_SERVER['SCRIPT_NAME']) : '';
    $dir = $script !== '' ? rh_normalize_path(dirname($script)) : '';

    if ($dir === '.' || $dir === '/' || $dir === '') {
        $dir = '';
    }

    $path = $dir . '/' . ltrim($target, '/');
    $query = $params ? '?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986) : '';

    if (isset($_SERVER['HTTP_HOST']) && preg_match('/^[A-Za-z0-9.\-]+(?::\d+)?$/', $_SERVER['HTTP_HOST'])) {
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        return $scheme . '://' . $_SERVER['HTTP_HOST'] . $path . $query;
    }

    return $path . $query;
}

function rh_validate_pdf_name($name) {
    $name = trim((string)$name);

    if ($name === '' || strlen($name) > 255 || preg_match('/[\/\\\\]/', $name) || strpos($name, "\0") !== false) {
        return false;
    }

    return basename($name);
}

function rh_collection_root($collection) {
    $segments = [
        'books' => 'bigBooks',
        'handouts' => 'handouts',
    ];

    if (!isset($segments[$collection])) {
        return false;
    }

    $root = realpath(__DIR__ . '/Bookscollection/' . $segments[$collection]);

    return ($root && is_dir($root)) ? $root : false;
}

function rh_path_is_inside($path, $root) {
    $path = rh_normalize_path($path);
    $root = rh_normalize_path($root);

    return stripos($path, rtrim($root, '/') . '/') === 0;
}

function rh_resolve_pdf_path($storedPath, $fileName, $collection) {
    $file = rh_validate_pdf_name($fileName);
    $root = rh_collection_root($collection);

    if ($file === false || $root === false) {
        return false;
    }

    $stored = rh_normalize_path($storedPath);
    $relative = '';

    if (preg_match('#(?:^|/)Bookscollection/(.+)$#i', $stored, $matches)) {
        $relative = rh_normalize_path($matches[1]);
    } else {
        $relative = $stored;
    }

    $relative = ltrim($relative, '/');
    $expectedSegment = $collection === 'books' ? 'bigBooks' : 'handouts';

    if ($relative !== '' && stripos($relative, $expectedSegment . '/') === 0) {
        $candidate = realpath(__DIR__ . '/Bookscollection/' . $relative);

        if (
            $candidate &&
            is_file($candidate) &&
            rh_path_is_inside($candidate, $root) &&
            strtolower(basename($candidate)) === strtolower($file)
        ) {
            return $candidate;
        }
    }

    $matches = [];
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS)
    );

    foreach ($iterator as $item) {
        if (
            $item->isFile() &&
            strtolower($item->getFilename()) === strtolower($file)
        ) {
            $candidate = realpath($item->getPathname());

            if ($candidate && rh_path_is_inside($candidate, $root)) {
                $matches[] = $candidate;
            }
        }
    }

    return count($matches) === 1 ? $matches[0] : false;
}

function rh_send_pdf($path, $downloadName) {
    $path = realpath($path);

    if (
        $path === false ||
        !is_file($path) ||
        !is_readable($path) ||
        strtolower(pathinfo($path, PATHINFO_EXTENSION)) !== 'pdf'
    ) {
        rh_json_error(404, 'PDF file not found');
    }

    $name = rh_validate_pdf_name($downloadName);
    $name = $name === false ? basename($path) : $name;
    $name = str_replace(["\r", "\n", '"'], '', $name);

    header('Content-Description: File Transfer');
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="' . $name . '"');
    header('Content-Length: ' . filesize($path));
    header('Expires: 0');
    header('Cache-Control: must-revalidate');
    header('Pragma: public');

    readfile($path);
    exit;
}

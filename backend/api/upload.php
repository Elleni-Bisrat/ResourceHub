<?php

require_once dirname(__DIR__) . '/components/common/autoload.php';

RH_Http::cors();
RH_Http::preflight();
RH_Http::requireMethod('POST');

$contributorId = PermissionService::requirePermission('submit_resource');


if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    $code = isset($_FILES['file']) ? $_FILES['file']['error'] : -1;
    $messages = [
        UPLOAD_ERR_INI_SIZE   => 'File exceeds the server upload size limit',
        UPLOAD_ERR_FORM_SIZE  => 'File exceeds the form size limit',
        UPLOAD_ERR_PARTIAL    => 'File was only partially uploaded',
        UPLOAD_ERR_NO_FILE    => 'No file was uploaded',
        UPLOAD_ERR_NO_TMP_DIR => 'Server temporary directory is missing',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
        UPLOAD_ERR_EXTENSION  => 'A PHP extension blocked the upload',
    ];
    RH_Http::error(400, isset($messages[$code]) ? $messages[$code] : 'Upload failed');
}

$tmpPath  = $_FILES['file']['tmp_name'];
$origName = basename($_FILES['file']['name']);

// Size check: 50 MB ceiling.
$maxBytes = 50 * 1024 * 1024;
if ($_FILES['file']['size'] > $maxBytes) {
    RH_Http::error(400, 'File exceeds the 50 MB size limit');
}

// Extension must be .pdf
if (strtolower(pathinfo($origName, PATHINFO_EXTENSION)) !== 'pdf') {
    RH_Http::error(400, 'Only PDF files are accepted');
}

// MIME check using finfo (more reliable than the browser-supplied type).
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime  = $finfo->file($tmpPath);
if ($mime !== 'application/pdf') {
    RH_Http::error(400, 'File content is not a valid PDF');
}


$pendingDir = dirname(__DIR__) . '/Bookscollection/pending/';

if (!is_dir($pendingDir)) {
    if (!mkdir($pendingDir, 0755, true)) {
        RH_Http::error(500, 'Could not create pending directory');
    }
}

// Sanitize the original name: keep alphanumeric, dash, underscore, dot.
$safeName = preg_replace('/[^a-zA-Z0-9\-_.]/', '_', $origName);
$safeName = preg_replace('/_+/', '_', $safeName);

// Prefix with timestamp and a random token to avoid name collisions.
$storedName = time() . '_' . bin2hex(random_bytes(4)) . '_' . $safeName;

$destination = $pendingDir . $storedName;

if (!move_uploaded_file($tmpPath, $destination)) {
    RH_Http::error(500, 'Could not save the uploaded file');
}

// Return the stored file name; the caller passes this to api/submissions.php.
RH_Http::json([
    'file_name'    => $storedName,
    'original_name' => $origName,
    'size_mb'      => round(filesize($destination) / (1024 * 1024), 2),
], 201);

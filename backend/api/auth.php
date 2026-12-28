<?php

require_once dirname(__DIR__) . '/components/common/autoload.php';

RH_Http::cors();
RH_Http::preflight();
RH_Http::requireMethod('GET');

$token = RH_Http::bearerToken();

if ($token === null) {
    RH_Http::error(401, 'Authentication required');
}

$claims = TokenService::verify($token);

if ($claims === null) {
    RH_Http::error(401, 'Invalid or expired token');
}

$uid = (int) ($claims['uid'] ?? 0);

if ($uid <= 0 || !PermissionService::checkPermission($uid, 'download')) {
    RH_Http::error(403, 'Permission denied');
}

$pdo  = RH_DB::get();
$stmt = $pdo->prepare('SELECT id, username, email, role FROM login WHERE id = ? LIMIT 1');
$stmt->execute([$uid]);
$user = $stmt->fetch();

if (!$user) {
    RH_Http::error(401, 'Invalid or expired token');
}

RH_Http::json(['user' => $user], 200);

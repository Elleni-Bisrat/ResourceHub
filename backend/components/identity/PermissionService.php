<?php
/** Identity authorization provider used by secured backend endpoints. */
class PermissionService {

    private const PERMISSIONS = [
        'admin' => ['download', 'submit_resource', 'review_submissions', 'view_reports'],
        'contributor' => ['download', 'submit_resource'],
        'student' => ['download'],
    ];

    /** Check a permission without throwing for an unknown or inactive user. */
    public static function checkPermission($userId, $permission) {
        try {
            $stmt = RH_DB::get()->prepare(
                'SELECT role, status FROM login WHERE id = ? LIMIT 1'
            );
            $stmt->execute([(int) $userId]);
            $user = $stmt->fetch();
        } catch (Throwable $error) {
            return false;
        }

        if (!$user || ($user['status'] ?? 'active') !== 'active') {
            return false;
        }

        return in_array($permission, self::PERMISSIONS[$user['role']] ?? [], true);
    }

    /** Require a valid bearer token and permission, returning the user id. */
    public static function requirePermission($permission) {
        $token = RH_Http::bearerToken();
        if ($token === null) {
            RH_Http::error(401, 'Authentication required');
        }

        $claims = TokenService::verify($token);
        if ($claims === null) {
            RH_Http::error(401, 'Invalid or expired token');
        }
        $userId = (int) ($claims['uid'] ?? 0);
        if ($userId <= 0) {
            RH_Http::error(401, 'Invalid or expired token');
        }

        if (!self::checkPermission($userId, $permission)) {
            RH_Http::error(403, 'Permission denied');
        }

        return $userId;
    }
}

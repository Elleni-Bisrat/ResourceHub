<?php
/**
 * Identity token provider.
 *
 * Tokens are signed, short-lived bearer tokens. The token secret should be
 * supplied through RESOURCEHUB_TOKEN_SECRET in deployed environments.
 */
class TokenService {

    private const TTL_SECONDS = 86400;

    private static function secret() {
        return getenv('RESOURCEHUB_TOKEN_SECRET') ?: 'resourcehub-development-token-secret';
    }

    private static function encode($value) {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private static function decode($value) {
        $padding = strlen($value) % 4;
        if ($padding > 0) {
            $value .= str_repeat('=', 4 - $padding);
        }
        $decoded = base64_decode(strtr($value, '-_', '+/'), true);
        return $decoded === false ? null : $decoded;
    }

    /** Issue a token containing the supplied claims. */
    public static function issue(array $claims) {
        $payload = array_merge($claims, [
            'iat' => time(),
            'exp' => time() + self::TTL_SECONDS,
        ]);
        $body = self::encode(json_encode($payload, JSON_UNESCAPED_SLASHES));
        $signature = self::encode(hash_hmac('sha256', $body, self::secret(), true));
        return $body . '.' . $signature;
    }

    /** Return verified claims, or null for malformed, forged, or expired tokens. */
    public static function verify($token) {
        $parts = explode('.', (string) $token);
        if (count($parts) !== 2) {
            return null;
        }

        [$body, $signature] = $parts;
        $expected = self::encode(hash_hmac('sha256', $body, self::secret(), true));
        if (!hash_equals($expected, $signature)) {
            return null;
        }

        $json = self::decode($body);
        $claims = $json === null ? null : json_decode($json, true);
        if (!is_array($claims) || (int) ($claims['exp'] ?? 0) < time()) {
            return null;
        }

        return $claims;
    }
}

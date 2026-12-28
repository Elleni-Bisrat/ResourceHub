<?php

class RH_DB {
    /** @var PDO|null */
    private static $pdo = null;

    /** @return PDO */
    public static function get() {
        if (self::$pdo === null) {
            $config = rh_config();
            $db = $config['db'];

            self::$pdo = new PDO(
                'mysql:host=' . $db['host'] . ';dbname=' . $db['dbname'] . ';charset=utf8mb4',
                $db['username'],
                $db['password'],
                [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]
            );
        }

        return self::$pdo;
    }
}

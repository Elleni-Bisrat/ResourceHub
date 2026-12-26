<?php
/** Identity statistics provider consumed by the reporting component. */
class UserStatistics {

    public static function getUserStatistics() {
        $pdo = RH_DB::get();

        $total = (int) $pdo->query('SELECT COUNT(*) FROM login')->fetchColumn();

        $byRole = $pdo->query(
            'SELECT role, COUNT(*) AS count FROM login GROUP BY role ORDER BY role'
        )->fetchAll();

        $byStatus = $pdo->query(
            'SELECT status, COUNT(*) AS count FROM login GROUP BY status ORDER BY status'
        )->fetchAll();

        $signups = $pdo->query(
            "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, COUNT(*) AS count
             FROM login
             WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
             GROUP BY DATE_FORMAT(created_at, '%Y-%m')
             ORDER BY month"
        )->fetchAll();

        return [
            'total_users' => $total,
            'by_role' => self::normaliseCounts($byRole, 'role'),
            'by_status' => self::normaliseCounts($byStatus, 'status'),
            'signups_by_month' => self::normaliseCounts($signups, 'month'),
        ];
    }

    private static function normaliseCounts(array $rows, $label) {
        return array_map(static function ($row) use ($label) {
            return [$label => $row[$label], 'count' => (int) $row['count']];
        }, $rows);
    }
}

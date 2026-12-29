<?php

class CsvWriter {

    public static function produce(array $datasets) {
        $first = isset($datasets[0]) ? $datasets[0] : ['headers' => [], 'rows' => []];

        $lines = [self::row($first['headers'])];
        foreach ($first['rows'] as $row) {
            $lines[] = self::row(array_values($row));
        }

        return implode("\r\n", $lines) . "\r\n";
    }

    private static function row($values) {
        $cells = array_map(function ($value) {
            if ($value === null) return '';
            $value = (string) $value;
            // Quote when needed: separator, quote, newline.
            if (strpbrk($value, ",\"\r\n") !== false) {
                return '"' . str_replace('"', '""', $value) . '"';
            }
            return $value;
        }, $values);

        return implode(',', $cells);
    }
}

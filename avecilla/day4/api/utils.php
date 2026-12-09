<?php

declare(strict_types = 1);

function birthDateToSqlDate(string $birthDate): ?string
{
    $date = trim($birthDate);

    if (preg_match('/^(\d{2})-(\d{2})-(\d{4})$/', $date, $parts) !== 1) {
        return null;
    }

    $month = (int)$parts[1];
    $day = (int)$parts[2];
    $year = (int)$parts[3];

    if ($year < 1900 || !checkdate($month, $day, $year)) {
        return null;
    }

    $sqlDate = sprintf("%04d-%02d-%02d", $year, $month, $day);

    if ($sqlDate > date("Y-m-d")) {
        return null;
    }

    return $sqlDate;
}

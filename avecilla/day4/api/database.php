<?php

declare(strict_types = 1);

require __DIR__ . "/utils.php";

$host = "127.0.0.1";
$database = "carl_ruselle_avecilla";
$username = "root";
$password = "";
$charset = "utf8mb4";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $mysqli = new mysqli($host, $username, $password, $database);
    $mysqli->set_charset($charset);
} catch (mysqli_sql_exception $exception) {
    if (!headers_sent()) {
        header("Content-Type: application/json; charset=utf-8");
        http_response_code(500);
    }

    echo json_encode([
        "ok" => false,
        "message" => "Database connection failed.",
    ]);

    exit;
}

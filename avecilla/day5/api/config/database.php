<?php

declare(strict_types = 1);

$host = "127.0.0.1";
$database = "carl";
$username = "root";
$password = "";
$charset = "utf8mb4";

try {
    ORM::configure("mysql:host={$host};dbname={$database};charset={$charset}");
    ORM::configure("username", $username);
    ORM::configure("password", $password);
    ORM::configure("error_mode", PDO::ERRMODE_EXCEPTION);

    ORM::get_db();
} catch (PDOException $exception) {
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

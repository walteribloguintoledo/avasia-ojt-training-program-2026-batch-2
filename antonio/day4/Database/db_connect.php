<?php

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

function db_connect(): mysqli
{
    $host = 'localhost';
    $database = 'rhoanne_nicole_antonio';
    $username = 'root';
    $password = '';

    return new mysqli($host, $username, $password, $database);
}

function json_response(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload);
    exit;
}

function request_data(): array
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['status' => 'error', 'message' => 'Only POST requests are allowed.'], 405);
    }

    return $_POST;
}

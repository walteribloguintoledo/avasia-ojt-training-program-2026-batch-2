<?php

declare(strict_types = 1);

require_once __DIR__ . "/../session.php";

header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "ok" => false,
        "message" => "Method not allowed.",
    ]);
    exit;
}

$user = getSession();

if ($user === null) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "message" => "Not logged in.",
    ]);
    exit;
}

deleteSession();

http_response_code(200);
echo json_encode([
    "ok" => true,
    "message" => "Logged out successfully.",
]);
exit;

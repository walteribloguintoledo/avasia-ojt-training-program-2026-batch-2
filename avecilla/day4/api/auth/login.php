<?php

declare(strict_types = 1);

require_once __DIR__ . "/../database.php";
require_once __DIR__ . "/../user.php";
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

$rawBody = file_get_contents("php://input");
$payload = json_decode($rawBody ?: "", true);

if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode([
        "ok" => false,
        "message" => "Invalid JSON request body.",
    ]);
    exit;
}

$username = trim((string)($payload["username"] ?? ""));
$password = trim((string)($payload["password"] ?? ""));

if ($username === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "ok" => false,
        "message" => "Username and password are required.",
    ]);
    exit;
}

$user = getUserByUsername($mysqli, $username, true);

if ($user === null) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "message" => "User not found.",
    ]);
    exit;
}

if (empty($user["passwordHash"]) || !password_verify($password, $user["passwordHash"])) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "message" => "Wrong password.",
    ]);
    exit;
}

unset($user["passwordHash"]);
createSession($user);

http_response_code(200);
echo json_encode([
    "ok" => true,
    "message" => "Logged in successfully.",
    "user" => $user,
]);
exit;

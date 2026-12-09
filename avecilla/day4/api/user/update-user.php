<?php

declare(strict_types = 1);

require_once __DIR__ . "/../database.php";
require_once __DIR__ . "/../user.php";
require_once __DIR__ . "/../session.php";
require_once __DIR__ . "/../utils.php";

header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "ok" => false,
        "message" => "Method not allowed.",
    ]);
    exit;
}

$sessionUser = getSession();

if ($sessionUser === null) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "message" => "Not authenticated.",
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

$birthDate = trim((string)($payload["birthDate"] ?? $payload["birth_date"] ?? ""));
$sqlBirthDate = birthDateToSqlDate($birthDate);

if ($sqlBirthDate === null) {
    http_response_code(422);
    echo json_encode([
        "ok" => false,
        "message" => "Enter a valid birth date in MM-DD-YYYY format.",
    ]);
    exit;
}

$age = array_key_exists("age", $payload) && $payload["age"] !== "" && $payload["age"] !== null
    ? (int)$payload["age"]
    : null;

$result = updateUser($mysqli, (int)$sessionUser["id"], [
    "full_name" => trim((string)($payload["fullName"] ?? $payload["full_name"] ?? "")),
    "nickname" => trim((string)($payload["nickname"] ?? "")),
    "birth_date" => $sqlBirthDate,
    "age" => $age,
    "mobile_number" => trim((string)($payload["mobileNumber"] ?? $payload["mobile_number"] ?? "")),
    "address" => trim((string)($payload["address"] ?? "")),
]);

if ($result["ok"] && isset($result["user"])) {
    updateSession($result["user"]);
}

http_response_code((int)$result["code"]);

$response = [
    "ok" => (bool)$result["ok"],
    "message" => (string)$result["message"],
];

if (isset($result["user"])) {
    $response["user"] = $result["user"];
}

echo json_encode($response);
exit;

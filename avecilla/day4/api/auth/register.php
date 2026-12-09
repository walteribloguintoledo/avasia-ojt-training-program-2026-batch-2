<?php

declare(strict_types = 1);

require_once __DIR__ . "/../database.php";
require_once __DIR__ . "/../user.php";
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

$fullName = trim((string)($payload["fullName"] ?? ""));
$nickname = trim((string)($payload["nickname"] ?? ""));
$birthDate = trim((string)($payload["birthDate"] ?? ""));
$age = (int)($payload["age"] ?? 0);
$mobileNumber = trim((string)($payload["mobileNumber"] ?? ""));
$address = trim((string)($payload["address"] ?? ""));
$username = trim((string)($payload["username"] ?? ""));
$email = trim((string)($payload["email"] ?? ""));
$password = trim((string)($payload["password"] ?? ""));

$sqlBirthDate = birthDateToSqlDate($birthDate);

if ($sqlBirthDate === null) {
    http_response_code(422);
    echo json_encode([
        "ok" => false,
        "message" => "Enter a valid birth date in MM-DD-YYYY format.",
    ]);
    exit;
}

$statement = $mysqli->prepare(
    "SELECT id
     FROM users
     WHERE username = ? OR email = ?
     LIMIT 1"
);

if ($statement === false) {
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "message" => "Failed to prepare user check statement.",
    ]);
    exit;
}

$statement->bind_param("ss", $username, $email);

if (!$statement->execute()) {
    $errorMessage = $statement->error;
    $statement->close();

    http_response_code(400);
    echo json_encode([
        "ok" => false,
        "message" => "Failed to check existing user: " . $errorMessage,
    ]);
    exit;
}

$existingUser = $statement->get_result()->fetch_assoc();
$statement->close();

if ($existingUser !== null) {
    http_response_code(409);
    echo json_encode([
        "ok" => false,
        "message" => "Username or email is already registered.",
    ]);
    exit;
}

$result = createUser($mysqli, [
    "full_name" => $fullName,
    "nickname" => $nickname,
    "birth_date" => $sqlBirthDate,
    "age" => $age,
    "mobile_number" => $mobileNumber,
    "address" => $address,
    "username" => $username,
    "email" => $email,
    "password" => $password,
]);

if (!$result["ok"]) {
    http_response_code((int)$result["code"]);
    echo json_encode([
        "ok" => false,
        "message" => (string)$result["message"],
    ]);
    exit;
}

http_response_code(201);
echo json_encode([
    "ok" => true,
    "message" => "Registered successfully.",
    "user" => $result["user"],
]);
exit;

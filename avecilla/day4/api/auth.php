<?php

declare(strict_types = 1);

require_once __DIR__ . "/user.php";
require_once __DIR__ . "/session.php";
require_once __DIR__ . "/utils.php";

function loginUser(mysqli $mysqli, array $payload): array
{
    $username = trim((string)($payload["username"] ?? ""));
    $password = trim((string)($payload["password"] ?? ""));

    if ($username === "" || $password === "") {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Username and password are required.",
        ];
    }

    $user = getUserByUsername($mysqli, $username, true);

    if ($user === null) {
        return [
            "ok" => false,
            "code" => 401,
            "message" => "User not found.",
        ];
    }

    if (empty($user["passwordHash"]) || !password_verify($password, $user["passwordHash"])) {
        return [
            "ok" => false,
            "code" => 401,
            "message" => "Wrong password.",
        ];
    }

    unset($user["passwordHash"]);
    createSession($user);

    return [
        "ok" => true,
        "code" => 200,
        "message" => "Logged in successfully.",
        "user" => $user,
    ];
}

function registerUser(mysqli $mysqli, array $payload): array
{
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
        return [
            "ok" => false,
            "code" => 422,
            "message" => "Enter a valid birth date in MM-DD-YYYY format.",
        ];
    }

    $statement = $mysqli->prepare(
        "SELECT id
         FROM users
         WHERE username = ? OR email = ?
         LIMIT 1"
    );

    if ($statement === false) {
        return [
            "ok" => false,
            "code" => 500,
            "message" => "Failed to prepare user check statement.",
        ];
    }

    $statement->bind_param(
        "ss",
        $username,
        $email
    );

    if (!$statement->execute()) {
        $errorMessage = $statement->error;

        $statement->close();

        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to check existing user: " . $errorMessage,
        ];
    }

    $existingUser = $statement->get_result()->fetch_assoc();

    $statement->close();

    if ($existingUser !== null) {
        return [
            "ok" => false,
            "code" => 409,
            "message" => "Username or email is already registered.",
        ];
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
        return $result;
    }

    $createdUser = $result["user"];

    return [
        "ok" => true,
        "code" => 201,
        "message" => "Registered successfully.",
        "user" => $createdUser,
    ];
}

function logoutUser(): array
{
    $user = getSession();

    if ($user === null) {
        return [
            "ok" => false,
            "code" => 401,
            "message" => "Not logged in.",
        ];
    }

    deleteSession();

    return [
        "ok" => true,
        "code" => 200,
        "message" => "Logged out successfully.",
    ];
}

function getHomeSessionState(mysqli $mysqli): array
{
    $sessionUser = getSession();

    if ($sessionUser === null) {
        return [
            "ok" => true,
            "code" => 200,
            "message" => "Guest session.",
            "authenticated" => false,
            "user" => null,
        ];
    }

    $columns = "id, full_name, nickname, birth_date, age, mobile_number, address, username, email";

    $statement = $mysqli->prepare(
        "SELECT {$columns}
         FROM users
         WHERE id = ?
         LIMIT 1"
    );

    if ($statement === false) {
        return [
            "ok" => false,
            "code" => 500,
            "message" => "Failed to prepare user lookup statement.",
        ];
    }

    $userId = (int)$sessionUser["id"];

    $statement->bind_param("i", $userId);

    if (!$statement->execute()) {
        $errorMessage = $statement->error;

        $statement->close();

        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to fetch user session: " . $errorMessage,
        ];
    }

    $userRow = $statement->get_result()->fetch_assoc();

    $statement->close();

    if (!$userRow) {
        deleteSession();

        return [
            "ok" => true,
            "code" => 200,
            "message" => "Session invalid.",
            "authenticated" => false,
            "user" => null,
        ];
    }

    $formattedUser = formatUser($userRow);

    updateSession($formattedUser);

    return [
        "ok" => true,
        "code" => 200,
        "message" => "Session active.",
        "authenticated" => true,
        "user" => $formattedUser,
    ];
}

<?php

declare(strict_types = 1);

function formatUser(array $userRow): array
{
    return [
        "id" => (int)$userRow["id"],
        "fullName" => $userRow["full_name"],
        "nickname" => $userRow["nickname"],
        "birthDate" => $userRow["birth_date"],
        "age" => isset($userRow["age"]) ? (int)$userRow["age"] : null,
        "mobileNumber" => $userRow["mobile_number"],
        "address" => $userRow["address"],
        "username" => $userRow["username"],
        "email" => $userRow["email"],
    ];
}

// READ
function getUserByUsername(mysqli $mysqli, string $username, bool $isPasswordIncluded = false): ?array
{
    $columns = "id, full_name, nickname, birth_date, age, mobile_number, address, username, email";

    if ($isPasswordIncluded) {
        $columns .= ", password";
    }

    $statement = $mysqli->prepare(
        "SELECT {$columns}
         FROM users
         WHERE username = ?
         LIMIT 1"
    );

    if ($statement === false) {
        return null;
    }

    $statement->bind_param(
        "s",
        $username
    );

    $statement->execute();

    $user = $statement->get_result()->fetch_assoc();

    $statement->close();

    if (!$user) {
        return null;
    }

    $formattedUser = formatUser($user);

    if ($isPasswordIncluded && isset($user["password"])) {
        $formattedUser["passwordHash"] = $user["password"];
    }

    return $formattedUser;
}

function getAllUsers(mysqli $mysqli): array
{
    $result = $mysqli->query(
        "SELECT id, full_name, nickname, birth_date, age, mobile_number, address, username, email
         FROM users
         ORDER BY id ASC"
    );

    if ($result === false) {
        return [];
    }

    $users = [];

    while ($userRow = $result->fetch_assoc()) {
        $users[] = formatUser($userRow);
    }

    return $users;
}

// CREATE
function createUser(mysqli $mysqli, array $user): array
{
    $passwordHash = password_hash($user["password"], PASSWORD_DEFAULT);
    $age = isset($user["age"]) && $user["age"] !== "" ? (int)$user["age"] : null;

    $statement = $mysqli->prepare(
        "INSERT INTO users (full_name, nickname, birth_date, age, mobile_number, address, username, email, password)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
    );

    if ($statement === false) {
        return [
            "ok" => false,
            "code" => 500,
            "message" => "Failed to prepare user insert statement.",
        ];
    }

    $statement->bind_param(
        "sssisssss",
        $user["full_name"],
        $user["nickname"],
        $user["birth_date"],
        $age,
        $user["mobile_number"],
        $user["address"],
        $user["username"],
        $user["email"],
        $passwordHash
    );

    if (!$statement->execute()) {
        $errorMessage = $statement->error;

        $statement->close();

        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to create user: " . $errorMessage,
        ];
    }

    $statement->close();

    return [
        "ok" => true,
        "code" => 201,
        "message" => "User created successfully.",
        "user" => getUserByUsername($mysqli, $user["username"]),
    ];
}

// UPDATE
function updateUser(mysqli $mysqli, int $userId, array $user): array
{
    if ($userId <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    $columns = "id, full_name, nickname, birth_date, age, mobile_number, address, username, email";

    $findStatement = $mysqli->prepare(
        "SELECT {$columns}
         FROM users
         WHERE id = ?
         LIMIT 1"
    );

    if ($findStatement === false) {
        return [
            "ok" => false,
            "code" => 500,
            "message" => "Failed to prepare user lookup statement.",
        ];
    }

    $findStatement->bind_param(
        "i",
        $userId
    );

    $findStatement->execute();

    $existingUserRow = $findStatement->get_result()->fetch_assoc();

    $findStatement->close();

    if (!$existingUserRow) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User not found.",
        ];
    }

    $age = array_key_exists("age", $user) && $user["age"] !== ""
        ? (int)$user["age"]
        : (isset($existingUserRow["age"]) ? (int)$existingUserRow["age"] : null);

    $updateStatement = $mysqli->prepare(
        "UPDATE users
         SET full_name = ?, nickname = ?, birth_date = ?, age = ?, mobile_number = ?, address = ?
         WHERE id = ?"
    );

    if ($updateStatement === false) {
        return [
            "ok" => false,
            "code" => 500,
            "message" => "Failed to prepare user update statement.",
        ];
    }

    $updateStatement->bind_param(
        "sssissi",
        $user["full_name"],
        $user["nickname"],
        $user["birth_date"],
        $age,
        $user["mobile_number"],
        $user["address"],
        $userId
    );

    if (!$updateStatement->execute()) {
        $errorMessage = $updateStatement->error;

        $updateStatement->close();

        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to update user: " . $errorMessage,
        ];
    }

    $updateStatement->close();

    $updatedUser = formatUser([
        "id" => $existingUserRow["id"],
        "full_name" => $user["full_name"],
        "nickname" => $user["nickname"],
        "birth_date" => $user["birth_date"],
        "age" => $age,
        "mobile_number" => $user["mobile_number"],
        "address" => $user["address"],
        "username" => $existingUserRow["username"],
        "email" => $existingUserRow["email"],
    ]);

    return [
        "ok" => true,
        "code" => 200,
        "message" => "User updated successfully.",
        "user" => $updatedUser,
    ];
}

// DELETE
function deleteUser(mysqli $mysqli, int $userId): array
{
    if ($userId <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    $statement = $mysqli->prepare(
        "DELETE FROM users
        WHERE id = ?"
    );

    if ($statement === false) {
        return [
            "ok" => false,
            "code" => 500,
            "message" => "Failed to prepare user delete statement.",
        ];
    }

    $statement->bind_param(
        "i",
        $userId
    );

    if (!$statement->execute()) {
        $errorMessage = $statement->error;

        $statement->close();

        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to delete user: " . $errorMessage,
        ];
    }

    $deletedUserCount = $statement->affected_rows;

    $statement->close();

    if ($deletedUserCount === 0) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User not found.",
        ];
    }

    return [
        "ok" => true,
        "code" => 200,
        "message" => "User deleted successfully.",
    ];
}

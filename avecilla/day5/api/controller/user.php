<?php

declare(strict_types = 1);

// READ ALL
function read_all_users(): array
{
    $users = get_user_data_all();

    foreach ($users as &$user) {
        $credential = get_user_credential_by_uid($user["uid"]);
        if ($credential !== null) {
            $user["username"] = $credential["username"];
            $user["email"] = $credential["email"];
        }
    }

    unset($user);
    return $users;
}

// READ BY UID
function read_user_by_uid(int $uid): ?array
{
    $user = get_user_data_by_uid($uid);
    if ($user === null) {
        return null;
    }

    $credential = get_user_credential_by_uid($uid);
    if ($credential !== null) {
        $user["username"] = $credential["username"];
        $user["email"] = $credential["email"];
    }

    return $user;
}

// CREATE
function add_user(array $payload): array
{
    return signup_user($payload);
}

// UPDATE
function edit_user_by_uid(int $uid, array $payload): array
{
    $sql_birth_date = birthDateToSqlDate(trim((string)($payload["birthDate"] ?? "")));
    if ($sql_birth_date === null) {
        return [
            "ok" => false,
            "code" => 422,
            "message" => "Enter a valid birth date in MM-DD-YYYY format.",
        ];
    }

    return update_user_data_by_uid($uid, [
        "full_name" => trim((string)($payload["fullName"] ?? "")),
        "nickname" => trim((string)($payload["nickname"] ?? "")),
        "birth_date" => $sql_birth_date,
        "age" => (int)($payload["age"] ?? 0),
        "contact_number" => preg_replace('/\D+/', '', trim((string)($payload["contactNumber"] ?? ""))) ?? "",
        "address" => trim((string)($payload["address"] ?? "")),
    ]);
}

// DELETE
function remove_user_by_uid(int $uid): array
{
    return delete_user_data_by_uid($uid);
}

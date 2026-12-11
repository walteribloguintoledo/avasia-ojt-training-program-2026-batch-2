<?php

declare(strict_types = 1);

// LOGIN
function login_user(array $payload): array
{
    $username = trim((string)($payload["username"] ?? ""));
    $password = (string)($payload["password"] ?? "");

    $credential = get_user_credential_by_username($username);
    if ($credential === null) {
        return [
            "ok" => false,
            "code" => 401,
            "message" => "User not found.",
        ];
    }

    if (!password_verify($password, $credential["password"])) {
        return [
            "ok" => false,
            "code" => 401,
            "message" => "Wrong password.",
        ];
    }

    $user = get_user_data_by_uid((int)$credential["uid"]);
    if ($user === null) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User data not found.",
        ];
    }

    $session = create_user_session((int)$credential["uid"]);
    if (!$session["ok"]) {
        return $session;
    }

    $user["username"] = $credential["username"];
    $user["email"] = $credential["email"];

    return [
        "ok" => true,
        "code" => 200,
        "message" => "Logged in successfully.",
        "token" => $session["token"],
        "user" => $user,
    ];
}

// SIGNUP
function signup_user(array $payload): array
{
    $full_name = trim((string)($payload["fullName"] ?? ""));
    $nickname = trim((string)($payload["nickname"] ?? ""));
    $birth_date = trim((string)($payload["birthDate"] ?? ""));
    $age = (int)($payload["age"] ?? 0);
    $contact_number = preg_replace('/\D+/', '', trim((string)($payload["contactNumber"] ?? ""))) ?? "";
    $address = trim((string)($payload["address"] ?? ""));
    $username = trim((string)($payload["username"] ?? ""));
    $email = trim((string)($payload["email"] ?? ""));
    $password = (string)($payload["password"] ?? "");

    $sql_birth_date = birthDateToSqlDate($birth_date);

    if ($sql_birth_date === null) {
        return [
            "ok" => false,
            "code" => 422,
            "message" => "Enter a valid birth date in MM-DD-YYYY format.",
        ];
    }

    if (get_user_credential_by_username($username) !== null) {
        return [
            "ok" => false,
            "code" => 409,
            "message" => "Username is already registered.",
        ];
    }

    if (get_user_credential_by_email($email) !== null) {
        return [
            "ok" => false,
            "code" => 409,
            "message" => "Email is already registered.",
        ];
    }

    $user_data = create_user_data([
        "full_name" => $full_name,
        "nickname" => $nickname,
        "birth_date" => $sql_birth_date,
        "age" => $age,
        "contact_number" => $contact_number,
        "address" => $address,
    ]);

    if (!$user_data["ok"]) {
        return $user_data;
    }

    $uid = (int)$user_data["user"]["uid"];
    $credential = create_user_credential($uid, [
        "username" => $username,
        "email" => $email,
        "password" => $password,
    ]);

    if (!$credential["ok"]) {
        delete_user_data_by_uid($uid);
        return $credential;
    }

    return [
        "ok" => true,
        "code" => 201,
        "message" => "Registered successfully.",
        "user" => array_merge($user_data["user"], [
            "username" => $username,
            "email" => $email,
        ]),
    ];
}

// RESET PASSWORD
function reset_user_password(array $payload): array
{
    $email = trim((string)($payload["email"] ?? ""));
    $password = (string)($payload["password"] ?? "");

    $credential = get_user_credential_by_email($email);
    if ($credential === null) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "Email not found.",
        ];
    }

    return update_user_credential_by_uid((int)$credential["uid"], ["password" => $password]);
}

// LOGOUT
function logout_user(string $token): array
{
    return delete_user_session_by_token($token);
}

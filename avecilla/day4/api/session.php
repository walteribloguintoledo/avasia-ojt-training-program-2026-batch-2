<?php

declare(strict_types = 1);

function startSession(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

// READ
function getSession(): ?array
{
    startSession();

    if (empty($_SESSION["isAuthenticated"]) || empty($_SESSION["user"])) {
        return null;
    }

    return $_SESSION["user"];
}

// CREATE
function createSession(array $user): void
{
    startSession();
    session_regenerate_id(true);

    $_SESSION["user"] = [
        "id" => (int)$user["id"],
        "fullName" => $user["fullName"],
        "nickname" => $user["nickname"],
        "birthDate" => $user["birthDate"],
        "age" => isset($user["age"]) ? (int)$user["age"] : null,
        "mobileNumber" => $user["mobileNumber"],
        "address" => $user["address"],
        "username" => $user["username"],
        "email" => $user["email"],
    ];

    $_SESSION["isAuthenticated"] = true;
}

// UPDATE
function updateSession(array $user): void
{
    startSession();

    if (empty($_SESSION["isAuthenticated"]) || empty($_SESSION["user"])) {
        return;
    }

    $_SESSION["user"] = [
        "id" => (int)$user["id"],
        "fullName" => $user["fullName"],
        "nickname" => $user["nickname"],
        "birthDate" => $user["birthDate"],
        "age" => isset($user["age"]) ? (int)$user["age"] : null,
        "mobileNumber" => $user["mobileNumber"],
        "address" => $user["address"],
        "username" => $user["username"],
        "email" => $user["email"],
    ];
}

// DELETE
function deleteSession(): void
{
    startSession();

    $_SESSION = [];

    if (ini_get("session.use_cookies")) {
        $cookieParams = session_get_cookie_params();

        setcookie(
            session_name(),
            "",
            [
                "expires" => time() - 42000,
                "path" => $cookieParams["path"],
                "domain" => $cookieParams["domain"],
                "secure" => (bool)$cookieParams["secure"],
                "httponly" => (bool)$cookieParams["httponly"],
                "samesite" => $cookieParams["samesite"] ?: "Lax",
            ]
        );
    }

    session_destroy();
}

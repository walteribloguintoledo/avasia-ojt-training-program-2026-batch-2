<?php

declare(strict_types = 1);

function get_authenticated_user(string $token): ?array
{
    $token = trim($token);

    if ($token === "") {
        return null;
    }

    $session = get_user_session_by_token($token);

    if ($session === null) {
        return null;
    }

    $user = get_user_data_by_uid($session["uid"]);

    if ($user === null) {
        return null;
    }

    $credential = get_user_credential_by_uid($session["uid"]);

    if ($credential === null) {
        return null;
    }

    $user["username"] = $credential["username"];
    $user["email"] = $credential["email"];

    return $user;
}

<?php

declare(strict_types = 1);

// READ
function get_user_session_by_token(string $token): ?array
{
    if ($token === "") {
        return null;
    }

    $session = ORM::for_table("user_session")
        ->where("token", hash("sha256", $token))
        ->find_one();

    if (!$session) {
        return null;
    }

    return ["uid" => (int)$session->uid];
}

// CREATE
function create_user_session(int $uid): array
{
    if ($uid <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    try {
        $token = bin2hex(random_bytes(32));

        $new_session = ORM::for_table("user_session")->create();

        $new_session->uid = $uid;
        $new_session->token = hash("sha256", $token);

        $new_session->save();
        return [
            "ok" => true,
            "code" => 201,
            "message" => "Session created successfully.",
            "token" => $token,
        ];
    } catch (Throwable $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to create session.",
        ];
    }
}

// DELETE
function delete_user_session_by_token(string $token): array
{
    if ($token === "") {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid token.",
        ];
    }

    $session = ORM::for_table("user_session")
        ->where("token", hash("sha256", $token))
        ->find_one();

    if (!$session) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "Session not found.",
        ];
    }

    try {
        $session->delete();
        return [
            "ok" => true,
            "code" => 200,
            "message" => "Session deleted successfully.",
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to delete session.",
        ];
    }
}

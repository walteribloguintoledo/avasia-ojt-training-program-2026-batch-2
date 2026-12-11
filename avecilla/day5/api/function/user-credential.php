<?php

declare(strict_types = 1);

// READ
function get_user_credential_by_uid(int $uid): ?array
{
    if ($uid <= 0) {
        return null;
    }

    $credential = ORM::for_table("user_credential")
        ->where("uid", $uid)
        ->find_one();

    return $credential ? $credential->as_array() : null;
}

function get_user_credential_by_username(string $username): ?array
{
    $credential = ORM::for_table("user_credential")
        ->where("username", $username)
        ->find_one();

    return $credential ? $credential->as_array() : null;
}

function get_user_credential_by_email(string $email): ?array
{
    $credential = ORM::for_table("user_credential")
        ->where("email", $email)
        ->find_one();

    return $credential ? $credential->as_array() : null;
}

// CREATE
function create_user_credential(int $uid, array $user): array
{
    if ($uid <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    try {
        $new_credential = ORM::for_table("user_credential")->create();

        $new_credential->uid = $uid;
        $new_credential->username = $user["username"];
        $new_credential->email = $user["email"];
        $new_credential->password = password_hash($user["password"], PASSWORD_DEFAULT);

        $new_credential->save();
        return [
            "ok" => true,
            "code" => 201,
            "message" => "User credentials created successfully.",
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to create user credentials: " . $exception->getMessage(),
        ];
    }
}

// UPDATE
function update_user_credential_by_uid(int $uid, array $user): array
{
    if ($uid <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    $credential = ORM::for_table("user_credential")
        ->where("uid", $uid)
        ->find_one();

    if (!$credential) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User credentials not found.",
        ];
    }

    try {
        if (isset($user["username"])) {
            $credential->username = $user["username"];
        }

        if (isset($user["email"])) {
            $credential->email = $user["email"];
        }

        if (!empty($user["password"])) {
            $credential->password = password_hash(
                $user["password"],
                PASSWORD_DEFAULT
            );
        }

        $credential->save();
        return [
            "ok" => true,
            "code" => 200,
            "message" => "User credentials updated successfully.",
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to update user credentials.",
        ];
    }
}

// DELETE
function delete_user_credential_by_uid(int $uid): array
{
    if ($uid <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    $credential = ORM::for_table("user_credential")
        ->where("uid", $uid)
        ->find_one();

    if (!$credential) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User credentials not found.",
        ];
    }

    try {
        $credential->delete();
        return [
            "ok" => true,
            "code" => 200,
            "message" => "User credentials deleted successfully.",
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to delete user credentials.",
        ];
    }
}

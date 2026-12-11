<?php

declare(strict_types = 1);

// FORMAT
function format_user_data(array $user): array
{
    $resolvedUid = $user["uid"] ?? $user["id"] ?? 0;

    return [
        "uid" => (int)$resolvedUid,
        "full_name" => $user["full_name"],
        "nickname" => $user["nickname"],
        "birth_date" => $user["birth_date"],
        "age" => (int)$user["age"],
        "contact_number" => $user["contact_number"],
        "address" => $user["address"],
    ];
}

// READ
function get_user_data_all(): array
{
    $rows = ORM::for_table("user_data")
        ->order_by_asc("id")
        ->find_many();

    $users = [];
    foreach ($rows as $row) {
        $users[] = format_user_data($row->as_array());
    }

    return $users;
}

function get_user_data_by_uid(int $uid): ?array
{
    if ($uid <= 0) {
        return null;
    }

    $user = ORM::for_table("user_data")->find_one($uid);
    return $user ? format_user_data($user->as_array()) : null;
}

// CREATE
function create_user_data(array $user): array
{
    try {
        $new_user = ORM::for_table("user_data")->create();

        $new_user->full_name = $user["full_name"];
        $new_user->nickname = $user["nickname"];
        $new_user->birth_date = $user["birth_date"];
        $new_user->age = (int)$user["age"];
        $new_user->contact_number = $user["contact_number"];
        $new_user->address = $user["address"];

        $new_user->save();

        $createdUser = $new_user->as_array();
        $createdUser["uid"] = (int)$new_user->id();

        return [
            "ok" => true,
            "code" => 201,
            "message" => "User data created successfully.",
            "user" => format_user_data($createdUser),
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to create user data.",
        ];
    }
}

// UPDATE
function update_user_data_by_uid(int $uid, array $user): array
{
    if ($uid <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    $existing_user = ORM::for_table("user_data")->find_one($uid);
    if (!$existing_user) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User not found.",
        ];
    }

    try {
        $existing_user->full_name = $user["full_name"];
        $existing_user->nickname = $user["nickname"];
        $existing_user->birth_date = $user["birth_date"];
        $existing_user->age = (int)$user["age"];
        $existing_user->contact_number = $user["contact_number"];
        $existing_user->address = $user["address"];

        $existing_user->save();

        $updatedUser = $existing_user->as_array();
        $updatedUser["uid"] = (int)($updatedUser["uid"] ?? $existing_user->id() ?? $uid);

        return [
            "ok" => true,
            "code" => 200,
            "message" => "User data updated successfully.",
            "user" => format_user_data($updatedUser),
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to update user data.",
        ];
    }
}

// DELETE
function delete_user_data_by_uid(int $uid): array
{
    if ($uid <= 0) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Invalid user ID.",
        ];
    }

    $existing_user = ORM::for_table("user_data")->find_one($uid);
    if (!$existing_user) {
        return [
            "ok" => false,
            "code" => 404,
            "message" => "User not found.",
        ];
    }

    try {
        $existing_user->delete();
        return [
            "ok" => true,
            "code" => 200,
            "message" => "User deleted successfully.",
        ];
    } catch (PDOException $exception) {
        return [
            "ok" => false,
            "code" => 400,
            "message" => "Failed to delete user.",
        ];
    }
}

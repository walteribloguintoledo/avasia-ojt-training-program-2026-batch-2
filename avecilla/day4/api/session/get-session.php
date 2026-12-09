<?php

declare(strict_types = 1);

require_once __DIR__ . "/../database.php";
require_once __DIR__ . "/../user.php";
require_once __DIR__ . "/../session.php";

header("Content-Type: application/json; charset=utf-8");

$sessionUser = getSession();

if ($sessionUser === null) {
    http_response_code(200);
    echo json_encode([
        "ok" => true,
        "message" => "Guest session.",
        "authenticated" => false,
        "user" => null,
    ]);
    exit;
}

$freshUser = getUserByUsername($mysqli, (string)($sessionUser["username"] ?? ""));

if ($freshUser === null) {
    deleteSession();

    http_response_code(200);
    echo json_encode([
        "ok" => true,
        "message" => "Session invalid.",
        "authenticated" => false,
        "user" => null,
    ]);
    exit;
}

updateSession($freshUser);

http_response_code(200);
echo json_encode([
    "ok" => true,
    "message" => "Session active.",
    "authenticated" => true,
    "user" => $freshUser,
]);
exit;

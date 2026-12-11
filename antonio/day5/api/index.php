<?php

require_once __DIR__ . "/functions/config.php";
require_once __DIR__ . "/functions/database.php";
require_once __DIR__ . "/functions/user_functions.php";

$app = new \Slim\App();

session_start();

$app->get('/apps/find_user_by_id/{id}', function ($req, $res, $args) {
    $user = read_user_by_id($args['id']);

    if ($user === null) {
        return $res->withJson(["error" => 'User not found'], 404);
    }

    return $res->withJson($user);

});

$app->post('/apps/create_user', function ($req, $res) {
    $data = (array) $req->getParsedBody();

    if (empty($data['password'])) {
        return $res->withJson(['error' => 'Password is required'], 400);
    }

    $user = create_user($data);

    return $res->withJson($user, 201);

});

$app->post('/apps/update_user/{id}', function ($req, $res, $args) {
    $data = (array) $req->getParsedBody();

    if (!$data) {
        return $res->withJson(['error' => 'Request body is empty'], 400);
    }

    if (array_key_exists('password', $data) && $data['password'] === '') {
        return $res->withJson(['error' => 'Password cannot be empty'], 400);
    }

    $user = update_user_by_id($args['id'], $data);

    if ($user === null) {
        return $res->withJson(['error' => 'User not found'], 404);
    }

    return $res->withJson($user);
});

$app->post('/apps/login', function ($req, $res) {
    $data = (array) $req->getParsedBody();

    $login = trim($data['login'] ?? '');
    $password = $data['password'] ?? '';

    if ($login === '' || $password === '') {
        return $res->withJson(['error' => 'Username/email and password are required'], 400);
    }

    $user = login_user($login, $password);

    if ($user === null) {
        return $res->withJson(['error' => 'Invalid login credentials'], 401);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];

    return $res->withJson(['user' => $user]);
});

$app->post('/apps/logout', function ($req, $res) {
    logout_user();

    return $res->withJson(['message' => 'Logged out']);
});

$app->delete('/apps/delete_user', function ($req, $res) {
    if (empty($_SESSION['user_id'])) {
        return $res->withJson(['error' => 'You must be logged in to delete your account'], 401);
    }

    if (!delete_user_by_id($_SESSION['user_id'])) {
        logout_user();
        return $res->withJson(['error' => 'User not found'], 404);
    }

    logout_user();
    return $res->withJson(['message' => 'Account deleted']);
});


$app->run();

?>

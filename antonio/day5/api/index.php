<?php

require_once __DIR__ . "/functions/config.php";
require_once __DIR__ . "/functions/database.php";
require_once __DIR__ . "/functions/user_functions.php";

$app = new \Slim\App();

session_start();

function has_valid_csrf_token($req)
{
    $sessionToken = $_SESSION['csrf_token'] ?? '';
    $requestToken = $req->getHeaderLine('X-CSRF-Token');

    return $sessionToken !== ''
        && $requestToken !== ''
        && hash_equals($sessionToken, $requestToken);
}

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
    if (empty($_SESSION['user_id'])) {
        return $res->withJson(['error' => 'You must be logged in to update your profile'], 401);
    }

    if ((string) $_SESSION['user_id'] !== (string) $args['id']) {
        return $res->withJson(['error' => 'You can only update your own profile'], 403);
    }

    if (!has_valid_csrf_token($req)) {
        return $res->withJson(['error' => 'Invalid or missing security token'], 403);
    }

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

    $result = login_user($login, $password);

    if (!$result['ok']) {
        $messages = [
            'not_found' => 'Incorrect username or email.',
            'wrong_password' => 'Incorrect password.',
            'deactivated' => 'This account has been deactivated.'
        ];

        $message = $messages[$result['reason']] ?? 'Could not log in.';
        return $res->withJson(['error' => $message], 401);
    }

    $user = $result['user'];
    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    return $res->withJson([
        'user' => $user,
        'csrfToken' => $_SESSION['csrf_token']
    ]);
});

$app->post('/apps/logout', function ($req, $res) {
    logout_user();

    return $res->withJson(['message' => 'Logged out']);
});

$app->post('/apps/delete_user', function ($req, $res) {
    if (empty($_SESSION['user_id'])) {
        return $res->withJson(['error' => 'You must be logged in to deactivate your account'], 401);
    }

    if (!has_valid_csrf_token($req)) {
        return $res->withJson(['error' => 'Invalid or missing security token'], 403);
    }

    if (!deactivate_user_by_id($_SESSION['user_id'])) {
        logout_user();
        return $res->withJson(['error' => 'User not found'], 404);
    }

    logout_user();
    return $res->withJson(['message' => 'Account deactivated']);
});


$app->run();

?>

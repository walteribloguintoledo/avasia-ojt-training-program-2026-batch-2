<?php

require_once __DIR__ . '/update_function.php';

$app->put('/update', function ($request, $response) {

    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    $data = $request->getParsedBody();

    $result = updateUser(is_array($data) ? $data : []);

    return $response->withJson(
        $result['body'],
        $result['status']
    );
});

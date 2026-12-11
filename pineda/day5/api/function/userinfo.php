<?php

require_once __DIR__ . '/userinfo_function.php';



$app->get('/userinfo[/{id}]', function ($request, $response, $args) {

    $id = $args['id'] ?? null;

    if ($id !== null && (!ctype_digit($id) || (int)$id < 1)) {
        return $response->withJson([
            'success' => false,
            'message' => 'Invalid user ID.'
        ], 400);
    }

    $result = getUserInfo($id !== null ? (int)$id : null);

    return $response->withJson(
        $result['body'],
        $result['status']
    );
});
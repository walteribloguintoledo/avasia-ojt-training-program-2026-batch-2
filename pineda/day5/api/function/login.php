<?php

require_once __DIR__ . '/login_function.php';

$app->post('/login', function ($request, $response, $args) {

    // Get the data sent by AJAX
    $data = $request->getParsedBody();

    // Call the login function
    $result = loginUser($data ?? []);

    // Return JSON response through Slim
    return $response->withJson(
        $result['body'],
        $result['status']
    );
});

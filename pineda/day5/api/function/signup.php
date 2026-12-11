
<?php

require_once __DIR__ . '/signup_function.php';

$app->post('/signup', function ($request, $response, $args) {

    // Get the data sent by AJAX
    $data = $request->getParsedBody();

    // Call the signup function
    $result = registerUser($data ?? []);

    // Return JSON response through Slim
    return $response->withJson(
        $result['body'],
        $result['status']
    );
});

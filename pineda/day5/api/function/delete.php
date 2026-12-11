<?php

require_once __DIR__ . '/delete_function.php';

$app->any('/delete', function ($request, $response) {
    $result = deleteUser($request->getMethod());

    return $response->withJson(
        $result['body'],
        $result['status']
    );
});

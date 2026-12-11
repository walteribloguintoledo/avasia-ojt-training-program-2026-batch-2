<?php

// // Route without parameters
// $app->get('/hello', function ($request, $response) {
//     return $response->write('Hello!');
// });

// // Route with parameters
// $app->get('/hello/{name}', function ($request, $response, $args) {

//     $name = $args['name'];

//     return $response->write('Hello, ' . $name . '!');
// });

// // Another route without parameters
// $app->get('/users', function ($request, $response) {
//     return $response->write('List of users');
// });

// // Another route with parameters
// $app->get('/users/{id}', function ($request, $response, $args) {

//     $id = $args['id'];

//     return $response->write('User ID: ' . $id);
// });


// // ===================================
// // POST ROUTES
// // ===================================

// // Create a user
// $app->post('/create/user', function ($request, $response) {

//     $data = $request->getParsedBody();

//     $name = $data['name'] ?? '';

//     return $response->write('Created user: ' . $name);
// });


// // Update a user
// $app->post('/update/user/{id}', function ($request, $response, $args) {

//     $id = $args['id'];

//     $data = $request->getParsedBody();

//     $name = $data['name'] ?? '';

//     return $response->write(
//         'Updated user ID: ' . $id . ' with name: ' . $name
//     );
// });

// // AJAX POST ROUTE

// $app->post('/ajax/create/user', function ($request, $response) {

//     // Read JSON data sent by JavaScript
//     $data = json_decode((string) $request->getBody(), true);

//     $name = $data['name'] ?? '';

//     // Prepare response
//     $result = [
//         'status' => 'success',
//         'message' => 'User created successfully!',
//         'name' => $name
//     ];

//     // Return JSON response
//     $response->getBody()->write(json_encode($result));

//     return $response->withHeader('Content-Type', 'application/json');
// });

require_once __DIR__ . '/login_function.php';

$app->post('/login', function ($request, $response) {
    $data = $request->getParsedBody();
    $result = loginUser(is_array($data) ? $data : []);

    return $response->withJson(
        $result['body'],
        $result['status']
    );
});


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

require_once __DIR__ . '/delete_function.php';

$app->delete('/delete', function ($request, $response) {

    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }

    $result = deleteUser();

    return $response->withJson(
        $result['body'],
        $result['status']
    );
});

require_once __DIR__ . '/update.php';

require_once __DIR__ . '/userinfo.php';
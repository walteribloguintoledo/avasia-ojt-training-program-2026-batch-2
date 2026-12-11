<?php

$app->get('/session', function ($request, $response) {
    session_start();

    if (!isset($_SESSION['user_id'])) {
        return $response->withJson(['success' => false]);
    }

    return $response->withJson([
        'success' => true,
        'user' => [
            'user_id' => $_SESSION['user_id'],
            'fullName' => $_SESSION['full_name'],
            'username' => $_SESSION['username']
        ]
    ]);
});

$app->post('/login', function ($request, $response) {
    $data = $request->getParsedBody();
    $login = isset($data['username']) && is_string($data['username'])
        ? trim($data['username'])
        : '';
    $password = isset($data['password']) && is_string($data['password'])
        ? $data['password']
        : '';

    if ($login === '' || $password === '') {
        return $response->withJson([
            'success' => false,
            'message' => 'Please enter your username and password.'
        ], 400);
    }

    $user = find_user_by_login($login);
    if ($user !== false && (int) $user->status === 0) {
        return $response->withJson([
            'success' => false,
            'message' => 'This account is inactive.'
        ], 403);
    }

    if ($user === false || !password_verify($password, $user->password)) {
        return $response->withJson([
            'success' => false,
            'message' => 'Invalid username/email or password.'
        ], 401);
    }

    session_start();
    session_regenerate_id(true);
    $token = bin2hex(random_bytes(32));
    $_SESSION['auth_token'] = $token    ;
    $_SESSION['user_id'] = (int) $user->id;
    $_SESSION['full_name'] = $user->full_name;
    $_SESSION['username'] = $user->username;

    return $response->withJson([
        'success' => true,
        'message' => 'Login successful!',
        'token' => $token,
        'user' => [
            'user_id' => (int) $user->id,
            'fullName' => $user->full_name,
            'username' => $user->username,
            'email' => $user->email
        ]
    ]);
});

$app->post('/logout', function ($request, $response) {
    session_start();
    $_SESSION = [];
    session_destroy();

    return $response->withJson([
        'success' => true,
        'message' => 'Logout successful!'
    ]);
});

$app->get('/profile', function ($request, $response) {
    session_start();

    if (!isset($_SESSION['user_id'])) {
        return $response->withJson([
            'success' => false,
            'message' => 'Please login first.'
        ], 401);
    }

    $user = find_user_by_id($_SESSION['user_id']);
    if ($user === false) {
        return $response->withJson([
            'success' => false,
            'message' => 'User not found.'
        ], 404);
    }

    return $response->withJson([
        'success' => true,
        'user' => [
            'full_name' => $user->full_name,
            'nickname' => $user->nickname,
            'address' => $user->address,
            'birthday' => $user->birthday,
            'contact_no' => $user->contact_no,
            'username' => $user->username,
            'email' => $user->email
        ]
    ]);
});

$app->get('/users', function ($request, $response) {
    if (!is_authenticated_user()) {
        return $response->withJson([
            'success' => false,
            'message' => 'Please login first.'
        ], 401);
    }

    return $response->withJson(get_users());
});

$app->get('/users/{id}', function ($request, $response, $args) {
    if (!is_authenticated_user()) {
        return $response->withJson([
            'success' => false,
            'message' => 'Please login first.'
        ], 401);
    }

    $id = filter_var($args['id'], FILTER_VALIDATE_INT);
    if ($id === false || $id < 1) {
        return $response->withJson(['error' => 'Invalid user id'], 400);
    }
    if ((int) $_SESSION['user_id'] !== $id) {
        return $response->withJson([
            'success' => false,
            'message' => 'You can only access your own account.'
        ], 403);
    }

    $user = get_user_by_id($id);
    if ($user === false) {
        return $response->withJson(['error' => 'User not found'], 404);
    }

    return $response->withJson($user->as_array());
});

$app->put('/users/{id}', function ($request, $response, $args) {
    if (!is_authenticated_user()) {
        return $response->withJson([
            'success' => false,
            'message' => 'Please login first.'
        ], 401);
    }

    $id = filter_var($args['id'], FILTER_VALIDATE_INT);
    if ($id === false || $id < 1) {
        return $response->withJson(['error' => 'Invalid user id'], 400);
    }
    if ((int) $_SESSION['user_id'] !== $id) {
        return $response->withJson([
            'success' => false,
            'message' => 'You can only update your own account.'
        ], 403);
    }

    $data = $request->getParsedBody();
    if (!is_array($data)) {
        $data = json_decode($request->getBody()->getContents(), true);
    }
    if (!is_array($data) || count($data) === 0) {
        return $response->withJson(['error' => 'Provide at least one field to update'], 400);
    }

    $editableFields = [
        'full_name',
        'nickname',
        'address',
        'birthday',
        'contact_no',
        'username',
        'email'
    ];
    $allowedFields = array_merge($editableFields, ['password']);
    $unknownFields = array_diff(array_keys($data), $allowedFields);
    if (count($unknownFields) > 0) {
        return $response->withJson([
            'error' => 'Unsupported field: ' . reset($unknownFields)
        ], 400);
    }

    $updates = [];
    foreach ($data as $field => $value) {
        if ($field === 'password') {
            if (!is_string($value) || !preg_match('/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/', $value)) {
                return $response->withJson([
                    'error' => 'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.'
                ], 400);
            }
            $updates[$field] = password_hash($value, PASSWORD_DEFAULT);
            continue;
        }

        if (!is_string($value) || trim($value) === '') {
            return $response->withJson(['error' => $field . ' must be a non-empty string'], 400);
        }
        $updates[$field] = trim($value);
    }

    if (isset($updates['email']) && !filter_var($updates['email'], FILTER_VALIDATE_EMAIL)) {
        return $response->withJson(['error' => 'A valid email is required'], 400);
    }

    $user = find_user_by_id($id);
    if ($user === false) {
        return $response->withJson(['error' => 'User not found'], 404);
    }

    foreach (['username', 'email'] as $uniqueField) {
        if (!isset($updates[$uniqueField])) {
            continue;
        }

        $existingUser = find_user_by_field_except_id(
            $uniqueField,
            $updates[$uniqueField],
            $id
        );
        if ($existingUser !== false) {
            return $response->withJson(['error' => $uniqueField . ' already exists'], 409);
        }
    }

    $user = update_user($user, $updates);

    $updatedUser = ['user_id' => $id];
    foreach ($editableFields as $field) {
        $updatedUser[$field] = $user->$field;
    }

    return $response->withJson([
        'success' => true,
        'message' => 'User updated',
        'user' => $updatedUser
    ]);
});

$app->post('/users', function ($request, $response) {
    $data = $request->getParsedBody();
    if (!is_array($data)) {
        return $response->withJson(['error' => 'Expected account fields in the request body'], 400);
    }

    $fields = [
        'full_name',
        'nickname',
        'address',
        'birthday',
        'contact_no',
        'username',
        'email'
    ];
    $accountData = [];

    foreach ($fields as $field) {
        $value = isset($data[$field]) && is_string($data[$field]) ? trim($data[$field]) : '';
        if ($value === '') {
            return $response->withJson(['error' => $field . ' is required'], 400);
        }
        $accountData[$field] = $value;
    }

    $password = isset($data['password']) && is_string($data['password'])
        ? $data['password']
        : '';
    if (trim($password) === '') {
        return $response->withJson(['error' => 'password is required'], 400);
    }

    if (!filter_var($accountData['email'], FILTER_VALIDATE_EMAIL)) {
        return $response->withJson(['error' => 'A valid email is required'], 400);
    }

    foreach (['username', 'email'] as $field) {
        if (find_user_by_field($field, $accountData[$field]) !== false) {
            return $response->withJson(['error' => $field . ' already exists'], 409);
        }
    }

    create_user($accountData, $password);

    return $response->withJson([
        'message' => 'Account created',
        'user' => $accountData
    ], 201);
});

$app->delete('/users/{username}', function ($request, $response, $args) {
    if (!is_authenticated_user()) {
        return $response->withJson([
            'success' => false,
            'message' => 'Please login first.'
        ], 401);
    }

    $username = trim($args['username']);
    if ($username === '') {
        return $response->withJson(['error' => 'Username is required'], 400);
    }

    $user = find_user_by_username($username);
    if ($user === false) {
        return $response->withJson(['error' => 'User not found'], 404);
    }
    if ((int) $user->id !== (int) $_SESSION['user_id']) {
        return $response->withJson([
            'success' => false,
            'message' => 'You can only deactivate your own account.'
        ], 403);
    }

    if (!deactivate_user($user)) {
        return $response->withJson(['error' => 'Could not deactivate user'], 500);
    }

    $_SESSION = [];
    session_destroy();

    return $response->withJson([
        'success' => true,
        'message' => 'Account deactivated'
    ]);
});




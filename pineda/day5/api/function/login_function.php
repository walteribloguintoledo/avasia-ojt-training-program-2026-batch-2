<?php

session_start();

require_once __DIR__ . '/db.php';

function loginUser($data) { 
    $requiredFields = [
        'username',
        'email',
        'password'
    ];

    foreach ($requiredFields as $field) {
        if (
            !isset($data[$field]) ||
            !is_string($data[$field]) ||
            trim($data[$field]) === ''
        ) {
            return [
                'status' => 400,
                'body' => [
                    'success' => false,
                    'message' => 'Please provide all required login fields.'
                ]
            ];
        }
    }

    $username = trim($data['username']);
    $email = trim($data['email']);
    $password = $data['password'];

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return [
            'status' => 400,
            'body' => [
                'success' => false,
                'message' => 'Invalid email format.'
            ]
        ];
    }

    $pdo = null;

    try {
        $pdo = ORM::get_db();
        $pdo->beginTransaction();

        $user = ORM::for_table('users')
            ->where('username', $username)
            ->where('email', $email)
            ->find_one();

        if (!$user || !password_verify($password, $user->password)) {
            $pdo->rollBack();

            return [
                'status' => 401,
                'body' => [
                    'success' => false,
                    'message' => 'Invalid username, email, or password.'
                ]
            ];
        }

        $user->status = 'login';
        $user->save();

        $pdo->commit();

        session_regenerate_id(true);

        $_SESSION['users_id'] = $user->users_id;
        $_SESSION['username'] = $username;
        $_SESSION['full_name'] = $user->full_name;
        

        return [
            'status' => 200,
            'body' => [
                'success' => true,
                'message' => 'Login successful!',
                'user' => [
                    'users_id' => $user->users_id,
                    'username' => $username,
                    'full_name' => $user->full_name
                ]
            ]
        ];

    } catch (Throwable $e) {
        if ($pdo instanceof PDO && $pdo->inTransaction()) {
            try {
                $pdo->rollBack();
            } catch (Throwable $rollbackError) {
                error_log('Login rollback error: ' . $rollbackError->getMessage());
            }
        }

        error_log('Login error: ' . $e->getMessage());

        return [
            'status' => 500,
            'body' => [
                'success' => false,
                'message' => 'An internal server error occurred.'
            ]
        ];
    }
}
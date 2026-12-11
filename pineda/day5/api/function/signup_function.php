<?php

require_once __DIR__ . '/common.php';

function registerUser($data)
{
    $requiredFields = [
        'full_name',
        'nickname',
        'address',
        'birthday',
        'contact_number',
        'username',
        'email',
        'password'
    ];

    // Check required fields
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
                    'message' => 'Please provide all required signup fields.'
                ]
            ];
        }
    }

    // Get and clean submitted values
    $fullname = trim($data['full_name']);
    $UUID = xguid();
    $nickname = trim($data['nickname']);
    $address = trim($data['address']);
    $birthday = trim($data['birthday']);

    // Validate birthday format: dd/mm/yyyy
    $date = DateTime::createFromFormat('!d/m/Y', $birthday);

    if (!$date || $date->format('d/m/Y') !== $birthday) {
        return [
            'status' => 400,
            'body' => [
                'success' => false,
                'message' => 'Invalid birthday format. Please use dd/mm/yyyy.'
            ]
        ];
    }

    $contactNumber = trim($data['contact_number']);
    $username = trim($data['username']);
    $email = trim($data['email']);
    $password = $data['password'];

    // Validate email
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

        // Create a new user using Idiorm
        $user = ORM::for_table('users')->create();

        $user->set([
            'full_name' => $fullname,
            'UUID' => $UUID,
            'nickname' => $nickname,
            'address' => $address,
            'birthday' => $date->format('Y-m-d'),
            'contact' => $contactNumber,
            'username' => $username,
            'email' => $email,
            'password' => password_hash($password, PASSWORD_DEFAULT),
            'status' => 'logout'
        ]);

        $user->save();

        $pdo->commit();

        return [
            'status' => 201,
            'body' => [
                'success' => true,
                'message' => 'Registration successful!'
            ]
        ];

    } catch (Throwable $e) {

        if ($pdo instanceof PDO && $pdo->inTransaction()) {
            try {
                $pdo->rollBack();
            } catch (Throwable $rollbackException) {
                error_log('Signup rollback error: ' . $rollbackException->getMessage());
            }
        }

        error_log('Signup error: ' . $e->getMessage());

        return [
            'status' => 500,
            'body' => [
                'success' => false,
                'message' => 'Unable to create the account.'
            ]
        ];
    }
}

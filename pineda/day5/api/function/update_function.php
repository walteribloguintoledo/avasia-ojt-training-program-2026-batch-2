<?php


function updateUser($data) {
    

    if (!isset($_SESSION['users_id'])) {
        return [
            'status' => 401,
            'body' => [
                'success' => false,
                'message' => 'Please log in before updating your account information.'
            ]
        ];
    }

    require_once __DIR__ . '/db.php';

    // Read PUT request data

    $requiredFields = [
        'full_name',
        'nickname',
        'address',
        'birthday',
        'contact_number',
        'username',
        'email'
    ];

    foreach ($requiredFields as $field) {
        if (!isset($data[$field]) || trim($data[$field]) === '') {
            return [
                'status' => 400,
                'body' => [
                    'success' => false,
                    'message' => 'Please provide all required fields.'
                ]
            ];
        }
    }

    $fullname = trim($data['full_name']);
    $nickname = trim($data['nickname']);
    $address = trim($data['address']);
    $birthday = $data['birthday'];
    $contactNumber = trim($data['contact_number']);
    $username = trim($data['username']);
    $email = trim($data['email']);
    $password = $data['password'] ?? '';

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return [
            'status' => 400,
            'body' => [
                'success' => false,
                'message' => 'Invalid email format.'
            ]
        ];
    }

    // Validate date from input type="date" (YYYY-MM-DD)
    $date = DateTime::createFromFormat('!Y-m-d', $birthday);

    if (!$date || $date->format('Y-m-d') !== $birthday) {
        return [
            'status' => 400,
            'body' => [
                'success' => false,
                'message' => 'Invalid birthday format. Please use YYYY-MM-DD.'
            ]
        ];
    }

    $userId = $_SESSION['users_id'];
    $pdo = null;

    try {
        $pdo = ORM::get_db();
        $pdo->beginTransaction();

        $user = ORM::for_table('users')->find_one($userId);

        if (!$user) {
            $pdo->rollBack();
            return [
                'status' => 404,
                'body' => [
                    'success' => false,
                    'message' => 'Your account could not be found.'
                ]
            ];
        }

        $user->set([
            'full_name' => $fullname,
            'nickname' => $nickname,
            'address' => $address,
            'birthday' => $birthday,
            'contact' => $contactNumber,
            'username' => $username,
            'email' => $email
        ]);

        if ($password !== '') {
            $user->password = password_hash($password, PASSWORD_DEFAULT);
        }

        $user->save();
        $pdo->commit();

        return [
            'status' => 200,
            'body' => [
                'success' => true,
                'message' => 'Account information updated successfully.'
            ]
        ];

    } catch (Throwable $e) {
        if ($pdo instanceof PDO && $pdo->inTransaction()) {
            try {
                $pdo->rollBack();
            } catch (Throwable $rollbackError) {
                error_log('Update rollback error: ' . $rollbackError->getMessage());
            }
        }

        error_log('Update error: ' . $e->getMessage());

        return [
            'status' => 500,
            'body' => [
                'success' => false,
                'message' => 'Unable to update account information.'
            ]
        ];
    }
}
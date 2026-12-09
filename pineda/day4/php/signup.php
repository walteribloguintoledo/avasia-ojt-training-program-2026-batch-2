<?php

header('Content-Type: application/json');

try {
    require_once 'db.php';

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

    foreach ($requiredFields as $field) {
        if (!isset($_POST[$field]) || trim($_POST[$field]) === '') {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Please provide all required signup fields.'
            ]);
            exit;
        }
    }

    $fullname = $_POST['full_name'];
    $nickname = $_POST['nickname'];
    $address = $_POST['address'];
    $birthday = $_POST['birthday'];
        $date = DateTime::createFromFormat('d/m/Y', $birthday);
    if (!$date || $date->format('d/m/Y') !== $birthday) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid birthday format. Please use dd/mm/yyyy.'
        ]);
        exit;
    }
    $birthday = $date->format('Y-m-d');
    $contactNumber = $_POST['contact_number'];
    $username = $_POST['username'];
    $email = $_POST['email'];
    $password = $_POST['password'];
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $status = 'logout';

    $db->begin_transaction();

    $stmt = $db->prepare("INSERT INTO users (
        `full_name`,
        `nickname`,
        `address`,
        `birthday`,
        `contact`,
        `username`,
        `email`,
        `password`,
        `status`
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param(
        'sssssssss',
        $fullname,
        $nickname,
        $address,
        $birthday,
        $contactNumber,
        $username,
        $email,
        $hashedPassword,
        $status
    );
    $stmt->execute();

    $db->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Registration successful!'
    ]);
} catch (Throwable $e) {
    if (isset($db) && $db instanceof mysqli) {
        try {
            $db->rollback();
        } catch (Throwable $rollbackException) {
            error_log('Signup rollback error: ' . $rollbackException->getMessage());
        }
    }

    error_log('Signup error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error is: ' . $e->getMessage()
    ]);
}

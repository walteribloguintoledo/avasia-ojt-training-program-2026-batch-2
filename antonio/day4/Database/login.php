<?php
session_start();
require_once __DIR__ . '/db_connect.php';

$data = request_data();
$username = trim($data['username'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if ($username === '' || $password === '') {
    json_response(['status' => 'error', 'message' => 'Please enter your username and password.'], 400);
}

try {
    $connection = db_connect();
    if ($email !== '') {
        $statement = $connection->prepare(
            'SELECT username, full_name, nickname, address, birthday, contact_no, email, password
             FROM users WHERE username = ? AND email = ? LIMIT 1'
        );
        $statement->bind_param('ss', $username, $email);
    } else {
        $statement = $connection->prepare(
            'SELECT username, full_name, nickname, address, birthday, contact_no, email, password
             FROM users WHERE username = ? LIMIT 1'
        );
        $statement->bind_param('s', $username);
    }

    $statement->execute();
    $result = $statement->get_result();
    $user = $result->fetch_assoc();
    $statement->close();
    $connection->close();

    if (!$user || !password_verify($password, $user['password'])) {
        json_response(['status' => 'error', 'message' => 'The username, email, or password is incorrect.'], 401);
    }

    $publicUser = [
        'username' => $user['username'],
        'fullName' => $user['full_name'],
        'nickname' => $user['nickname'],
        'address' => $user['address'],
        'birthday' => $user['birthday'],
        'contactNumber' => $user['contact_no'],
        'email' => $user['email']
    ];

    // Only the actual login form (which includes email) should establish a session.
    if ($email !== '') {
        session_regenerate_id(true);
        $_SESSION['user'] = $publicUser;
    }

    json_response([
        'status' => 'success',
        'message' => 'Login successful.',
        'user' => $publicUser
    ]);
} catch (mysqli_sql_exception $exception) {
    error_log($exception->getMessage());
    json_response(['status' => 'error', 'message' => 'Could not log in right now. Please try again.'], 500);
}

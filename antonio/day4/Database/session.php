<?php
session_start();
require_once __DIR__ . '/db_connect.php';
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');

if (empty($_SESSION['user']['username'])) {
    json_response(['status' => 'success', 'loggedIn' => false, 'user' => null]);
}

try {
    $username = $_SESSION['user']['username'];
    $connection = db_connect();
    $statement = $connection->prepare(
        'SELECT username, full_name, nickname, address, birthday, contact_no, email
         FROM users WHERE username = ? LIMIT 1'
    );
    $statement->bind_param('s', $username);
    $statement->execute();
    $result = $statement->get_result();
    $user = $result->fetch_assoc();
    $statement->close();
    $connection->close();

    if (!$user) {
        $_SESSION = [];
        session_destroy();
        json_response(['status' => 'success', 'loggedIn' => false, 'user' => null]);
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
    $_SESSION['user'] = $publicUser;

    json_response(['status' => 'success', 'loggedIn' => true, 'user' => $publicUser]);
} catch (mysqli_sql_exception $exception) {
    error_log($exception->getMessage());
    json_response(['status' => 'error', 'message' => 'Could not load the account right now.'], 500);
}

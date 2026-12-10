<?php
session_start();
require_once __DIR__ . '/db_connect.php';
request_data();

if (empty($_SESSION['user']['username'])) {
    json_response(['status' => 'error', 'message' => 'Please log in again to update your account.'], 401);
}

$username = $_SESSION['user']['username'];

try {
    $connection = db_connect();
    $statement = $connection->prepare('DELETE FROM users WHERE username = ?');
    $statement->bind_param('s', $username);
    $statement->execute();
    $statement->close();
    $connection->close();

    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $cookie = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $cookie['path'], $cookie['domain'], $cookie['secure'], $cookie['httponly']);
    }
    session_destroy();

    json_response(['status' => 'success', 'message' => 'Account deleted successfully.']);
} catch (mysqli_sql_exception $exception) {
    json_response(['status' => 'error', 'message' => 'An error occurred while deleting the account.'], 500);
}


?>

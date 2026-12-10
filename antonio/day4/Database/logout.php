<?php
require_once __DIR__ . '/db_connect.php';
request_data();
session_start();

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $cookie = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $cookie['path'], $cookie['domain'], $cookie['secure'], $cookie['httponly']);
}
session_destroy();

json_response(['status' => 'success', 'message' => 'You have been logged out.']);

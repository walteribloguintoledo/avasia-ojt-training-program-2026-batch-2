<?php
session_start();
require_once __DIR__ . '/db_connect.php';

if (empty($_SESSION['user']['username'])) {
    json_response(['status' => 'error', 'message' => 'Please log in again to update your account.'], 401);
}

$data = request_data();
$oldUsername = $_SESSION['user']['username'];
$username = trim($data['username'] ?? '');
$fullName = trim($data['fullname'] ?? '');
$nickname = trim($data['nickname'] ?? '');
$address = trim($data['address'] ?? '');
$birthday = trim($data['birthday'] ?? '');
$contactNumber = trim($data['contact'] ?? '');
$email = trim($data['email'] ?? '');

if ($username === '' || $fullName === '' || $nickname === '' || $address === '' ||
    $birthday === '' || $contactNumber === '' || $email === '') {
    json_response(['status' => 'error', 'message' => 'Please fill out all profile fields.'], 400);
}

if (strlen($username) > 150 || strlen($fullName) > 150 || strlen($nickname) > 100 || strlen($address) > 250 || strlen($email) > 150) {
    json_response(['status' => 'error', 'message' => 'One or more fields exceed the allowed length.'], 400);
}

if (!preg_match('/^[a-zA-Z\s]+$/', $fullName) || !preg_match('/^[a-zA-Z\s]+$/', $nickname)) {
    json_response(['status' => 'error', 'message' => 'Full name and nickname must contain only letters and spaces.'], 400);
}

$date = DateTime::createFromFormat('!Y-m-d', $birthday);
$dateErrors = DateTime::getLastErrors();
if (!$date || ($dateErrors !== false && ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0)) ||
    $date->format('Y-m-d') !== $birthday || $date >= new DateTime('today')) {
    json_response(['status' => 'error', 'message' => 'Enter a valid birthday before today.'], 400);
}

if (!preg_match('/^\d{11}$/', $contactNumber)) {
    json_response(['status' => 'error', 'message' => 'Contact number must be exactly 11 digits.'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['status' => 'error', 'message' => 'Please enter a valid email address.'], 400);
}

try {
    $connection = db_connect();
    $statement = $connection->prepare(
        'UPDATE users
         SET username = ?, full_name = ?, nickname = ?, address = ?, birthday = ?, contact_no = ?, email = ?
         WHERE username = ?'
    );
    $statement->bind_param('ssssssss', $username, $fullName, $nickname, $address, $birthday, $contactNumber, $email, $oldUsername);
    $statement->execute();
    $statement->close();
    $connection->close();

    $publicUser = [
        'username' => $username,
        'fullName' => $fullName,
        'nickname' => $nickname,
        'address' => $address,
        'birthday' => $birthday,
        'contactNumber' => $contactNumber,
        'email' => $email
    ];
    $_SESSION['user'] = $publicUser;

    json_response(['status' => 'success', 'message' => 'Profile updated successfully.', 'user' => $publicUser]);
} catch (mysqli_sql_exception $exception) {
    if ((int)$exception->getCode() === 1062) {
        json_response(['status' => 'error', 'message' => 'That username or email is already in use.'], 409);
    }

    error_log($exception->getMessage());
    json_response(['status' => 'error', 'message' => 'Could not update your profile. Please try again.'], 500);
}

<?php
require_once __DIR__ . '/db_connect.php';

$data = request_data();
$username = trim($data['username'] ?? '');
$fullName = trim($data['fullname'] ?? '');
$nickname = trim($data['nickname'] ?? '');
$address = trim($data['address'] ?? '');
$birthday = trim($data['birthday'] ?? '');
$contactNumber = trim($data['contact'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

if (
    $username === '' || $fullName === '' || $nickname === '' || $address === '' ||
    $birthday === '' || $contactNumber === '' || $email === '' || $password === ''
) {
    json_response(['status' => 'error', 'message' => 'Please fill out all fields.'], 400);
}

$date = DateTime::createFromFormat('!Y-m-d', $birthday);
$dateErrors = DateTime::getLastErrors();
if (
    !$date || ($dateErrors !== false && ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0)) ||
    $date->format('Y-m-d') !== $birthday || $date >= new DateTime('today')
) {
    json_response(['status' => 'error', 'message' => 'Enter a valid birthday before today.'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response(['status' => 'error', 'message' => 'Please enter a valid email address.'], 400);
}

if (!preg_match('/^\d{11}$/', $contactNumber)) {
    json_response(['status' => 'error', 'message' => 'Contact number must be exactly 11 digits.'], 400);
}

if (
    strlen($password) < 8 || !preg_match('/[A-Z]/', $password) || !preg_match('/[a-z]/', $password) ||
    !preg_match('/[0-9]/', $password) || !preg_match('/[\W_]/', $password)
) {
    json_response(['status' => 'error', 'message' => 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'], 400);
}

try {
    $connection = db_connect();
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $statement = $connection->prepare(
        'INSERT INTO users (username, full_name, nickname, address, birthday, contact_no, email, password)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $statement->bind_param('ssssssss', $username, $fullName, $nickname, $address, $birthday, $contactNumber, $email, $passwordHash);
    $statement->execute();
    $statement->close();
    $connection->close();

    json_response(['status' => 'success', 'message' => 'Account created successfully.']);
} catch (mysqli_sql_exception $exception) {
    if ((int) $exception->getCode() === 1062) {
        json_response(['status' => 'error', 'message' => 'That username or email is already registered.'], 409);
    }

    error_log($exception->getMessage());
    json_response(['status' => 'error', 'message' => 'Could not save the account. Please try again.'], 500);
}

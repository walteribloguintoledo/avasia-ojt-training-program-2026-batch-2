
<?php

header('Content-Type: application/json');
session_start();

require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    http_response_code(405);

    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed.'
    ]);
    exit;
}

if (!isset($_SESSION['users_id'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Please log in first.'
    ]);
    exit;
}

// Read PUT request data
parse_str(file_get_contents('php://input'), $data);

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
        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Please provide all required fields.'
        ]);
        exit;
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
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid email format.'
    ]);
    exit;
}

// Validate date from input type="date" (YYYY-MM-DD)
$date = DateTime::createFromFormat('!Y-m-d', $birthday);

if (!$date || $date->format('Y-m-d') !== $birthday) {
    http_response_code(400);

    echo json_encode([
        'success' => false,
        'message' => 'Invalid birthday format.'
    ]);
    exit;
}

$userId = $_SESSION['users_id'];

try {

    $db->begin_transaction();

    if ($password !== '') {

        $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $db->prepare(
            "UPDATE users SET
                full_name = ?,
                nickname = ?,
                address = ?,
                birthday = ?,
                contact = ?,
                username = ?,
                email = ?,
                password = ?
             WHERE users_id = ?
             LIMIT 1"
        );

        $stmt->bind_param(
            "ssssssssi",
            $fullname,
            $nickname,
            $address,
            $birthday,
            $contactNumber,
            $username,
            $email,
            $hashedPassword,
            $userId
        );

    } else {

        $stmt = $db->prepare(
            "UPDATE users SET
                full_name = ?,
                nickname = ?,
                address = ?,
                birthday = ?,
                contact = ?,
                username = ?,
                email = ?
             WHERE users_id = ?
             LIMIT 1"
        );

        $stmt->bind_param(
            "sssssssi",
            $fullname,
            $nickname,
            $address,
            $birthday,
            $contactNumber,
            $username,
            $email,
            $userId
        );
    }

    $stmt->execute();
    $stmt->close();

    $db->commit();

    echo json_encode([
        'success' => true,
        'message' => 'User information updated successfully.'
    ]);

} catch (Throwable $e) {

    $db->rollback();

    error_log('Update error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Unable to update account information.'
    ]);
}


<?php

header('Content-Type: application/json');
session_start();

require_once 'db.php';

if (!isset($_SESSION['users_id'])) {
    http_response_code(401);

    echo json_encode([
        'success' => false,
        'message' => 'Please log in first.'
    ]);
    exit;
}

try {

    $userId = $_SESSION['users_id'];

    $stmt = $db->prepare(
        "SELECT full_name, nickname, address, birthday,
                contact, username, email
         FROM users
         WHERE users_id = ?
         LIMIT 1"
    );

    $stmt->bind_param("i", $userId);
    $stmt->execute();

    $result = $stmt->get_result();
    $user = $result->fetch_assoc();

    $stmt->close();

    if (!$user) {
        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'User not found.'
        ]);
        exit;
    }

    echo json_encode([
        'success' => true,
        'user' => $user
    ]);

} catch (Throwable $e) {

    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Unable to retrieve user information.'
    ]);
}


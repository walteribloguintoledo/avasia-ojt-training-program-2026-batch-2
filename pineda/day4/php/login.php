
<?php

header('Content-Type: application/json');

session_start();

try {
    require_once 'db.php';

    // Start database transaction
    $db->begin_transaction();

    $requiredFields = [
        'username',
        'email',
        'password'
    ];

    foreach ($requiredFields as $field) {
        if (!isset($_POST[$field]) || trim($_POST[$field]) === '') {
            $db->rollback();

            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Please provide all required login fields.'
            ]);
            exit;
        }
    }

    $username = trim($_POST['username']);
    $email = trim($_POST['email']);
    $password = $_POST['password'];

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $db->rollback();

        http_response_code(400);

        echo json_encode([
            'success' => false,
            'message' => 'Invalid email format.'
        ]);
        exit;
    }

    $stmt = $db->prepare(
        "SELECT users_id, password
         FROM users
         WHERE username = ? AND email = ?
         LIMIT 1"
    );

    $stmt->bind_param("ss", $username, $email);
    $stmt->execute();

    $stmt->bind_result($userId, $hashedPassword);

    if (!$stmt->fetch()) {
        $stmt->close();
        $db->rollback();

        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Invalid username, email, or password.'
        ]);
        exit;
    }

    $stmt->close();

    if (!password_verify($password, $hashedPassword)) {
        $db->rollback();

        http_response_code(401);

        echo json_encode([
            'success' => false,
            'message' => 'Invalid username, email, or password.'
        ]);
        exit;
    }

    // Update user status
    $update = $db->prepare(
        "UPDATE users
         SET status = 'login'
         WHERE users_id = ?"
    );

    $update->bind_param("i", $userId);
    $update->execute();
    $update->close();

    // Commit transaction if everything succeeds
    $db->commit();

    // Start PHP session
    session_regenerate_id(true);

    $_SESSION['users_id'] = $userId;
    $_SESSION['username'] = $username;

    http_response_code(200);

    echo json_encode([
        'success' => true,
        'message' => 'Login successful!',
        'user' => [
            'users_id' => $userId,
            'username' => $username
        ]
    ]);

} catch (Throwable $e) {

    // Undo database changes if an error occurs
    try {
        $db->rollback();
    } catch (Throwable $rollbackError) {
        error_log('Rollback error: ' . $rollbackError->getMessage());
    }

    error_log('Login error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'An internal server error occurred.'
    ]);
}

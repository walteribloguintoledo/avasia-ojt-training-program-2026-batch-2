
<?php

header('Content-Type: application/json');
session_start();

require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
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

// Read DELETE request data
$data = $request->getParsedBody();
$result = updateUser(is_array($data) ? $data : []);

$userId = $_SESSION['users_id'];

try {

    $db->begin_transaction();

    $stmt = $db->prepare('DELETE FROM users WHERE users_id = ? LIMIT 1');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $deletedRows = $stmt->affected_rows;
    $stmt->close();

    if ($deletedRows !== 1) {
        $db->rollback();

        http_response_code(404);

        echo json_encode([
            'success' => false,
            'message' => 'Account not found.'
        ]);
        exit;
    }

    $db->commit();

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $cookieParams = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $cookieParams['path'],
            $cookieParams['domain'],
            $cookieParams['secure'],
            $cookieParams['httponly']
        );
    }

    session_destroy();

    http_response_code(200);

    echo json_encode([
        'success' => true,
        'message' => 'Account deleted successfully.'
    ]);

} catch (Throwable $e) {

    if (isset($db) && $db instanceof mysqli) {
        try {
            $db->rollback();
        } catch (Throwable $rollbackError) {
            error_log('Delete rollback error: ' . $rollbackError->getMessage());
        }
    }

    error_log('Delete error: ' . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'An error occurred while deleting the account.'
    ]); 
}

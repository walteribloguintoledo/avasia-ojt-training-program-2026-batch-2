<?php

function deleteUser($method)
{
    if (strtoupper($method) !== 'DELETE') {
        return [
            'status' => 405,
            'body' => [
                'success' => false,
                'message' => 'This endpoint only accepts DELETE requests.'
            ]
        ];
    }

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    if (!isset($_SESSION['users_id'])) {
        return [
            'status' => 401,
            'body' => [
                'success' => false,
                'message' => 'Please log in before deleting your account.'
            ]
        ];
    }

    $userId = $_SESSION['users_id'];
    $pdo = null;

    try {
        require_once __DIR__ . '/db.php';

        $pdo = ORM::get_db();
        $pdo->beginTransaction();

        $user = ORM::for_table('users')->find_one($userId);

        if (!$user) {
            $pdo->rollBack();

            return [
                'status' => 404,
                'body' => [
                    'success' => false,
                    'message' => 'Your account could not be found.'
                ]
            ];
        }

        $user->delete();
        $pdo->commit();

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

        return [
            'status' => 200,
            'body' => [
                'success' => true,
                'message' => 'Your account was deleted successfully.'
            ]
        ];
    } catch (Throwable $e) {
        if ($pdo instanceof PDO && $pdo->inTransaction()) {
            try {
                $pdo->rollBack();
            } catch (Throwable $rollbackError) {
                error_log('Delete rollback error: ' . $rollbackError->getMessage());
            }
        }

        error_log('Delete error: ' . $e->getMessage());

        return [
            'status' => 500,
            'body' => [
                'success' => false,
                'message' => 'We could not delete your account. Please try again.'
            ]
        ];
    }
}
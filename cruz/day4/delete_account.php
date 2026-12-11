<?php

session_start();

header("Content-Type: application/json");

require_once "db.php";


if (!isset($_SESSION["user_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "You must login first."
    ]);

    exit;

}

$user_id = $_SESSION["user_id"];
$sql = "DELETE FROM users WHERE user_id = ?";
$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "i",
    $user_id
);

if (mysqli_stmt_execute($stmt) && mysqli_stmt_affected_rows($stmt) === 1) {
    $_SESSION = [];
    session_destroy();
    echo json_encode([
        "success" => true,
        "message" => "Your account has been deleted successfully!"
    ]);

} else {
    echo json_encode([
        "success" => false,
        "message" => "Unable to delete your account."
    ]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);

?>

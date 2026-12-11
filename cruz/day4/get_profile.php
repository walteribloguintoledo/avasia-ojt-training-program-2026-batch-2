
<?php

include "db.php";

session_start();

header("Content-Type: application/json");

if (!isset($_SESSION["user_id"])) {
    echo json_encode([
        "success" => false,
        "message" => "Please login first."
    ]);

    exit;

}

$user_id = $_SESSION["user_id"];

$sql = "SELECT
            full_name,
            nickname,
            address,
            birthday,
            contact_no,
            username,
            email
        FROM users
        WHERE user_id = ?";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param($stmt, "i", $user_id);

mysqli_stmt_execute($stmt);

mysqli_stmt_bind_result(
    $stmt,
    $full_name,
    $nickname,
    $address,
    $birthday,
    $contact_no,
    $username,
    $email
);

if (mysqli_stmt_fetch($stmt)) {
    echo json_encode([

        "success" => true,

        "user" => [
            "full_name" => $full_name,
            "nickname" => $nickname,
            "address" => $address,
            "birthday" => $birthday,
            "contact_no" => $contact_no,
            "username" => $username,
            "email" => $email
        ]
    ]);
} else {

    echo json_encode([
        "success" => false,
        "message" => "User not found."
    ]);

}
mysqli_stmt_close($stmt);

?>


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

$full_name = trim($_POST["full_name"] ?? "");
$nickname = trim($_POST["nickname"] ?? "");
$address = trim($_POST["address"] ?? "");
$birthday = $_POST["birthday"] ?? "";
$contact_no = trim($_POST["contact_no"] ?? "");
$username = trim($_POST["username"] ?? "");
$email = trim($_POST["email"] ?? "");


if (
    empty($full_name) ||
    empty($nickname) ||
    empty($address) ||
    empty($birthday) ||
    empty($contact_no) ||
    empty($username) ||
    empty($email)
) {

    echo json_encode([
        "success" => false,
        "message" => "Please complete all fields."
    ]);

    exit;

}

$sql = "UPDATE users SET
            full_name = ?,
            nickname = ?,
            address = ?,
            birthday = ?,
            contact_no = ?,
            username = ?,
            email = ?
        WHERE user_id = ?";


$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "sssssssi",
    $full_name,
    $nickname,
    $address,
    $birthday,
    $contact_no,
    $username,
    $email,
    $user_id
);


if (mysqli_stmt_execute($stmt)) {
    echo json_encode([
        "success" => true,
        "message" => "Account information updated successfully!"
    ]);

} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to update account information."
    ]);
}

mysqli_stmt_close($stmt);

?>

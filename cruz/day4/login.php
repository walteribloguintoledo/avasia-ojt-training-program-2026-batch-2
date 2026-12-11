
<?php

session_start();

header("Content-Type: application/json");

require_once "db.php";

$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($username) || empty($password)) {

    echo json_encode([
        "success" => false,
        "message" => "Please enter your username and password."
    ]);

    exit;
}

$sql = "SELECT user_id, full_name, username, email, password
        FROM users
        WHERE username = ? OR email = ?
        LIMIT 1";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "ss",
    $username,
    $username
);

mysqli_stmt_execute($stmt);

mysqli_stmt_bind_result(
    $stmt,
    $user_id,
    $full_name,
    $db_username,
    $db_email,
    $hashed_password
);

if (
    mysqli_stmt_fetch($stmt) &&
    password_verify($password, $hashed_password)
) {
    $_SESSION['user_id'] = $user_id;
    $_SESSION['full_name'] = $full_name;
    $_SESSION['username'] = $db_username;

    echo json_encode([
        "success" => true,
        "message" => "Login successful!",
        "user" => [
            "user_id" => $user_id,
            "fullName" => $full_name,
            "username" => $db_username,
            "email" => $db_email
        ]
    ]);

} else {
    echo json_encode([
        "success" => false,
        "message" => "Invalid username/email or password."
    ]);

}


mysqli_stmt_close($stmt);
mysqli_close($conn);

?>

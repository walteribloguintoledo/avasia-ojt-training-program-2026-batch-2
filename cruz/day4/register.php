
<?php

require_once "db.php";

$full_name = $_POST['full_name'];
$nickname = $_POST['nickname'];
$address = $_POST['address'];
$birthday = $_POST['birthday'];
$contact_no = $_POST['contact_no'];
$username = $_POST['username'];
$email = $_POST['email'];
$password = $_POST['password'];

$hashed_password = password_hash($password, PASSWORD_DEFAULT);

$sql = "INSERT INTO users
        (full_name, nickname, address, birthday, contact_no, username, email, password)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = mysqli_prepare($conn, $sql);

mysqli_stmt_bind_param(
    $stmt,
    "ssssssss",
    $full_name,
    $nickname,
    $address,
    $birthday,
    $contact_no,
    $username,
    $email,
    $hashed_password
);

if (mysqli_stmt_execute($stmt)) {
    echo "Registration successful!";
} else {
    echo "Registration failed: " . mysqli_stmt_error($stmt);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);

?>

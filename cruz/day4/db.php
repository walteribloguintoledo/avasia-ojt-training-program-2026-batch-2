
<?php

$host = "localhost";
$username = "root";
$password = "";
$database = "patricia_diane_cruz";

$conn = mysqli_connect($host, $username, $password, $database);


if (!$conn) {
    die("Database connection failed: " . mysqli_connect_error());
}

?>

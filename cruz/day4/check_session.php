<?php

session_start();

header("Content-Type: application/json");
if (isset($_SESSION["user_id"])) {

    echo json_encode([
        "success" => true,
        "user" => [
            "user_id" => $_SESSION["user_id"],
            "fullName" => $_SESSION["full_name"],
            "username" => $_SESSION["username"]
        ]
    ]);

} else {
    echo json_encode([
        "success" => false
    ]);
}

?>
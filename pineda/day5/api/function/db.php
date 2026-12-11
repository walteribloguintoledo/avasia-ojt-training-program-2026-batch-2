<?php

// $dbname = "karl_louis_pineda";
// $dbhost = "localhost";
// $dbuser = "root";
// $dbpass = "";

// $db = new mysqli($dbhost, $dbuser, $dbpass, $dbname);


ORM::configure('mysql:host=localhost;dbname=karl_louis_pineda;charset=utf8mb4');
ORM::configure('username', 'root');
ORM::configure('password', '');
ORM::configure('logging', true);
ORM::configure('return_result_sets', true);
ORM::configure('id_column', 'users_id');
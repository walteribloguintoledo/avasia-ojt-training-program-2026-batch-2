<?php

require_once __DIR__ . '/../vendor/j4mie/idiorm/idiorm.php';

ORM::configure('mysql:host=localhost;dbname=patricia_diane_cruz;charset=utf8mb4');
ORM::configure('username', 'root');
ORM::configure('password', '');
ORM::configure('logging', true);
ORM::configure('return_result_sets', true);

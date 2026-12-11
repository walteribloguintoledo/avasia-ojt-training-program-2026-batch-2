<?php

use \Psr\Http\Message\ServerRequestInterface as Request;
use \Psr\Http\Message\ResponseInterface as Response;

require __DIR__ . '/vendor/autoload.php';

$app = new \Slim\App;

require_once __DIR__ . '/functions/database.php';
require_once __DIR__ . '/functions/user_functions.php';
require_once __DIR__ . '/functions/users.php';

$app->run();
<?php
require_once __DIR__ . '/vendor/autoload.php';	
date_default_timezone_set("Asia/Manila");

$app = new Slim\App();

// $app->setBasePath('/project');

require_once __DIR__ . '/function/routes.php';

$app->run();
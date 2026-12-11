<?php

declare(strict_types = 1);

use Slim\Http\Request;
use Slim\Http\Response;

require "vendor/autoload.php";

require_once "./config/database.php";

require_once "./function/user-data.php";
require_once "./function/user-credential.php";
require_once "./function/user-session.php";

require_once "./middleware/auth.php";

require_once "./controller/auth.php";
require_once "./controller/user.php";
require_once "./controller/home.php";

require_once "./utility/utility.php";

$app = new \Slim\App;

$app->get("/", fn(Request $request, Response $response) =>
    $response->withRedirect("/day5/auth/")
);

$app->group("/auth", function () {
    $this->post("/login", function (Request $request, Response $response) {
        $payload = $request->getParsedBody();
        if (!is_array($payload)) {
            return $response->withJson([
                "ok" => false,
                "message" => "Invalid request body.",
            ], 400);
        }

        $result = login_user($payload);
        return $response->withJson($result, $result["code"]);
    });

    $this->post("/signup", function (Request $request, Response $response) {
        $payload = $request->getParsedBody();
        if (!is_array($payload)) {
            return $response->withJson([
                "ok" => false,
                "message" => "Invalid request body.",
            ], 400);
        }

        $result = signup_user($payload);
        return $response->withJson($result, $result["code"]);
    });

    $this->post("/reset", function (Request $request, Response $response) {
        $payload = $request->getParsedBody();
        if (!is_array($payload)) {
            return $response->withJson([
                "ok" => false,
                "message" => "Invalid request body.",
            ], 400);
        }

        $result = reset_user_password($payload);
        return $response->withJson($result, $result["code"]);
    });

    $this->post("/logout:{token}", function (Request $request, Response $response, array $args) {
        $result = logout_user(trim((string)$args["token"]));
        return $response->withJson($result, $result["code"]);
    });

});

$app->group("/user", function () {
    $this->get("/:{token}", function (Request $request, Response $response, array $args) {
        if (get_authenticated_user((string)$args["token"]) === null) {
            return $response->withJson([
                "ok" => false,
                "message" => "Unauthorized.",
            ], 401);
        }

        return $response->withJson([
            "ok" => true,
            "users" => read_all_users(),
        ], 200);
    });

    $this->get("/uid/{uid:[0-9]+}:{token}", function (Request $request, Response $response, array $args) {
        if (get_authenticated_user((string)$args["token"]) === null) {
            return $response->withJson([
                "ok" => false,
                "message" => "Unauthorized.",
            ], 401);
        }

        $user = read_user_by_uid((int)$args["uid"]);
        if ($user === null) {
            return $response->withJson([
                "ok" => false,
                "message" => "User not found.",
            ], 404);
        }

        return $response->withJson([
            "ok" => true,
            "user" => $user,
        ], 200);
    });

    $this->post("/create:{token}", function (Request $request, Response $response, array $args) {
        if (get_authenticated_user((string)$args["token"]) === null) {
            return $response->withJson([
                "ok" => false,
                "message" => "Unauthorized.",
            ], 401);
        }

        $payload = $request->getParsedBody();
        if (!is_array($payload)) {
            return $response->withJson([
                "ok" => false,
                "message" => "Invalid request body.",
            ], 400);
        }

        $result = add_user($payload);
        return $response->withJson($result, $result["code"]);
    });

    $this->post("/update/{uid:[0-9]+}:{token}", function (Request $request, Response $response, array $args) {
        if (get_authenticated_user((string)$args["token"]) === null) {
            return $response->withJson([
                "ok" => false,
                "message" => "Unauthorized.",
            ], 401);
        }

        $payload = $request->getParsedBody();
        if (!is_array($payload)) {
            return $response->withJson([
                "ok" => false,
                "message" => "Invalid request body.",
            ], 400);
        }

        $result = edit_user_by_uid((int)$args["uid"], $payload);
        return $response->withJson($result, $result["code"]);
    });

    $this->post("/delete/{uid:[0-9]+}:{token}", function (Request $request, Response $response, array $args) {
        if (get_authenticated_user((string)$args["token"]) === null) {
            return $response->withJson([
                "ok" => false,
                "message" => "Unauthorized.",
            ], 401);
        }

        $result = remove_user_by_uid((int)$args["uid"]);
        return $response->withJson($result, $result["code"]);
    });

});

$app->group("/home", function () {
    $this->get("/:{token}", function (Request $request, Response $response, array $args) {
        $user = get_authenticated_user((string)$args["token"]);
        if ($user === null) {
            return $response->withJson([
                "ok" => false,
                "authenticated" => false,
                "message" => "Not logged in.",
            ], 200);
        }

        return $response->withJson(
            get_home_data($user),
            200
        );
    });

});

$app->run();

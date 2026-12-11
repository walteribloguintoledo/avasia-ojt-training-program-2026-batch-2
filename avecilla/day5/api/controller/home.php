<?php

declare(strict_types = 1);

function get_home_data(array $user): array
{
    return [
        "ok" => true,
        "authenticated" => true,
        "user" => $user,
    ];
}

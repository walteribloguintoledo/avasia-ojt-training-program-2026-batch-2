<?php

require_once __DIR__ . '/common.php';

function getUserInfo($id = null) {

    try {

        // No ID provided: retrieve all users
        if ($id === null) {

            $users = ORM::for_table('users')->find_many();

            $result = [];

            foreach ($users as $user) {
                $result[] = [
                    'users_id' => $user->users_id,
                    'uuid' => $user->uuid,
                    'full_name' => $user->full_name,
                    'nickname' => $user->nickname,
                    'address' => $user->address,
                    'birthday' => $user->birthday,
                    'contact' => $user->contact ,
                    'username' => $user->username,
                    'email' => $user->email,
                    'password' => $user->password
                ];
            }

            return [
                'status' => 200,
                'body' => [
                    'success' => true,
                    'message' => 'Users retrieved successfully.',
                    'users' => $result
                ]
            ];
        }

        // ID provided: retrieve one specific user
        $user = ORM::for_table('users')->find_one($id);

        if (!$user) {
            return [
                'status' => 404,
                'body' => [
                    'success' => false,
                    'message' => 'User not found.'
                ]
            ];
        }

        return [
            'status' => 200,
            'body' => [
                'success' => true,
                'message' => 'User retrieved successfully.',
                'user' => [
                    'users_id' => $user->users_id,
                    'full_name' => $user->full_name,
                    'nickname' => $user->nickname,
                    'address' => $user->address,
                    'birthday' => $user->birthday,
                    'contact_number' => $user->contact,
                    'username' => $user->username,
                    'email' => $user->email
                ]
            ]
        ];

    } catch (Throwable $e) {

        error_log('User info error: ' . $e->getMessage());

        return [
            'status' => 500,
            'body' => [
                'success' => false,
                'message' => 'Unable to retrieve user information.'
            ]
        ];
    }
}


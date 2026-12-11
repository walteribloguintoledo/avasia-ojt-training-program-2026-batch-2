<?php
require_once __DIR__ . '/common.php';
function is_authenticated_user()
{
    if (session_id() === '') {
        session_start();
    }

    return isset($_SESSION['user_id'], $_SESSION['auth_token']);
}

function get_users()
{
    return ORM::for_table('users')
        ->select_many(
            ['user_id' => 'id'],
            'full_name',
            'nickname',
            'address',
            'birthday',
            'contact_no',
            'username',
            'email'
        )
        ->find_array();
}

function get_user_by_id($id)
{
    return ORM::for_table('users')
        ->select_many(
            ['user_id' => 'id'],
            'full_name',
            'nickname',
            'address',
            'birthday',
            'contact_no',
            'username',
            'email'
        )
        ->where('id', $id)
        ->find_one();
}

function find_user_by_id($id)
{
    return ORM::for_table('users')
        ->use_id_column('id')
        ->where('id', $id)
        ->find_one();
}

function find_user_by_field($field, $value)
{
    return ORM::for_table('users')
        ->where($field, $value)
        ->find_one();
}

function find_user_by_login($login)
{
    return ORM::for_table('users')
        ->where_any_is([
            ['username' => $login],
            ['email' => $login]
        ])
        ->find_one();
}

function find_user_by_field_except_id($field, $value, $id)
{
    return ORM::for_table('users')
        ->where($field, $value)
        ->where_not_equal('id', $id)
        ->find_one();
}

function update_user($user, $updates)
{
    foreach ($updates as $field => $value) {
        $user->$field = $value;
    }

    $user->save();

    return $user;
}

function create_user($accountData, $password)
{
    $user = ORM::for_table('users')->create();
    $user->uid = xguid();

    foreach ($accountData as $field => $value) {
        $user->$field = $value;
    }

    $user->password = password_hash($password, PASSWORD_DEFAULT);
    $user->save();

    return $user;
}

function find_user_by_username($username)
{
    return ORM::for_table('users')
        ->use_id_column('id')
        ->where('username', $username)
        ->find_one();
}


function deactivate_user($user)
{
    $user->status = 0;
    return $user->save();
}

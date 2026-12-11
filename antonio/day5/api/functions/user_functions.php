<?php


function read_user_asc()
{
    $user = ORM::for_table('users')->find_array();
}

function read_user_by_id($id)
{
    $user = ORM::for_table('users')->where('id', $id)->find_one();

    if (!$user) {
        return null;
    }

    $data = $user->as_array();
    return $data;
}
;

function create_user(array $data)
{
    $password = $data['password'] ?? '';

    if ($password === '') {
        return null;
    }

    $user = ORM::for_table('users')->create();
    $user->uid = xguid();
    $user->username = $data['username'] ?? '';
    $user->full_name = $data['full_name'] ?? '';
    $user->nickname = $data['nickname'] ?? '';
    $user->address = $data['address'] ?? '';
    $user->birthday = $data['birthday'] ?? '';
    $user->contact_no = $data['contact_no'] ?? '';
    $user->email = $data['email'] ?? '';
    $user->password = password_hash($password, PASSWORD_DEFAULT);
    $user->status = 1;
    $user->save();

    $userData = $user->as_array();
    unset($userData['password']);

    return $userData;
}
;

function update_user_by_id($id, array $data)
{
    $user = ORM::for_table('users')
        ->where('id', $id)
        ->find_one();

    if (!$user) {
        return null;
    }

    foreach ([
        'username',
        'full_name',
        'nickname',
        'address',
        'birthday',
        'contact_no',
        'email',
        'password'
    ] as $field) {
        if (!array_key_exists($field, $data)) {
            continue;
        }

        if ($field === 'password') {
            $user->password = password_hash($data[$field], PASSWORD_DEFAULT);
        } else {
            $user->$field = $data[$field];
        }
    }

    $user->save();

    $result = $user->as_array();
    unset($result['password']);

    return $result;
}
;

function xguid()
{
    mt_srand((double) microtime() * 10000);
    $charid = strtoupper(md5(uniqid(rand(), true)));
    $hyphen = chr(45);
    $uuid = substr($charid, 0, 8) . $hyphen . substr($charid, 8, 4) . $hyphen . substr($charid, 12, 4) . $hyphen . substr($charid, 16, 4) . $hyphen . substr($charid, 20, 12);
    return $uuid;
}
;
function login_user($login, $password)
{
    $user = ORM::for_table('users')
        ->where_equal('username', $login)
        ->find_one();

    if (!$user) {
        $user = ORM::for_table('users')
            ->where_equal('email', $login)
            ->find_one();
    }

    if (!$user) {
        return ['ok' => false, 'reason' => 'not_found'];
    }

    if ((int) $user->status !== 1) {
        return ['ok' => false, 'reason' => 'deactivated'];
    }

    if (!password_verify($password, $user->password)) {
        return ['ok' => false, 'reason' => 'wrong_password'];
    }

    $userData = $user->as_array();
    unset($userData['password']);

    return ['ok' => true, 'user' => $userData];
}
;

function logout_user()
{
    $_SESSION = [];
    session_destroy();
}
;

function deactivate_user_by_id($id)
{
    $user = ORM::for_table('users')
        ->where('id', $id)
        ->find_one();

    if (!$user) {
        return false;
    }

    $user->status = 0;
    $user->save();
    return true;
}
;


?>

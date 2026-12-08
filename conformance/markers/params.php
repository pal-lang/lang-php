<?php
function register($email, $password, $plan) {
    // pal-anchor: create_user
    $user = sign_up(['email' => $email, 'password' => $password], plan: 'free');
    // pal-anchor: notify
    send($user->plan);
    return $user;
}

<?php
class User {
    public function get($key) { return $key; }
}
class Admin extends User {}
class Service {
    public function __construct() { $this->client = new User(); }
    public function read($key) { return $this->client->get($key); }
}
function plain(User $user) {
    return $user->get("id");
}
function optional(?User $user) {
    return $user?->get("id");
}
function either(User|Admin $user) {
    return $user->get("id");
}
function anything(mixed $value) {
    return $value->get("id");
}
function mapping(array $value) {
    return $value["id"];
}
function build() {
    $cache = [];
    $user = new User();
    return $user->get($cache);
}

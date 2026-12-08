<?php
class Manager {
    public function redirect() { return 1; }
}
function pick($result, $now) {
    $manager = $result ? $result->manager : new Manager();
    $fallback = $result->manager ?? new Manager();
    $plain = $result->manager;
    return [$manager, $fallback, $plain, $now];
}

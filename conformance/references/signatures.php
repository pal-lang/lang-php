<?php
function fallback() {
    return 10;
}
function run($limit) {
    return $limit;
}
function handler($limit = fallback()) {
    return run($limit);
}

<?php
const ADMIN = "admin";
const LIMIT = 10;
$TWICE = "a";
$TWICE = "b";

function build($query) {
    $target = "/login?{$query}";
    $plain = "/home";
    $again = "/a";
    $again = "/b";
    $grown = "/x";
    $grown .= "/y";
    $query = "/q";
    return [$target, $plain, $again, $grown, $query];
}

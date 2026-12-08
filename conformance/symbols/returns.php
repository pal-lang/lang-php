<?php
namespace Fixture;

function total(): Money { return charge(); }
function log() {}
function fetch(): Page { return load(); }
function stop() { return; }
function each() { walk(function () { return 1; }); }
$double = fn ($x) => 2 * $x;
class Cart {
    public function total(): Money { return charge(); }
}

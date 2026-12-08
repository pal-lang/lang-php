<?php
class Runner {
    public function run() { return 1; }
}
function make($config): Runner {
    return new Runner();
}
function stamp() {
    return null;
}
function prepare($config) {
    make(config)->run();
    wrap(stamp()->iso());
}

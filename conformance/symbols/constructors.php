<?php
class Account {
    public function __construct($owner) { $this->owner = $owner; }
}
class Plain {
    public function name() { return "plain"; }
}
function open_account($owner) {
    return new Account($owner);
}

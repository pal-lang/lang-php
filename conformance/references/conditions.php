<?php
function route($state, $waiting) {
    if ($state->grant == "token") {
        issue($state);
    } else {
        succeed($state);
    }
    while ($waiting) {
        poll($waiting);
    }
    finish($state);
}

function issue($state) { return $state; }

function succeed($state) { return $state; }

function poll($waiting) { return $waiting; }

function finish($state) { return $state; }

function gate($state) {
    if (!$state->ready && $state->count >= 3 || $state->name !== "x") {
        allow($state);
    }
    return $state->count < 10 && $state->ready;
}

function allow($state) { return $state; }

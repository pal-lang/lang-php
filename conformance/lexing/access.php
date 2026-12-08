<?php
function load($user) {
    return $user?->profile->load();
}

<?php
function run($cart_2) {
    $total = $cart_2->items->count();
    helper_two($total);
    return $total;
}

function helper_two($value) {
    return $value;
}

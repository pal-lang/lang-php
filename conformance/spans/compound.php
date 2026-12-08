<?php
function checkout() {
    // pal-intent: money
    if ($ok) {
        charge();
    } else {
        refund();
    }
    audit();
}

<?php
function checkout() {
    if ($ok) {
        charge();
    }
    // pal-intent: money
    else {
        refund();
    }
    audit();
}

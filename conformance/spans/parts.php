<?php
function checkout() {
    // pal-anchor: persist
    // pal-intent: money
    save();
    // pal-anchor: persist
    audit();
}

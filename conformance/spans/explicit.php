<?php
function checkout() {
    // pal-anchor: prepare
    load();
    check();
    // /pal-anchor: prepare
    charge();
}

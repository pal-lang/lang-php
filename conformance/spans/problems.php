<?php
// /pal-intent: orphan
function checkout() {
    // pal-anchor: shared
    first();
    first(); // pal-intent: trailing
    // pal-intent: Not A Slug
    second();
    // pal-intent: dangling
}
function again() {
    // pal-anchor: shared
    second();
}

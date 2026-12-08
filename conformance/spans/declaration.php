<?php
class Cart {
    // pal-intent: money
    #[Cached('@cached')]
    function total() { charge(); }

    function reset() {}
}

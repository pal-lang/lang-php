<?php
// pal-intent: first
charge($amount);
// /pal-intent: first
// pal-intent: second
charge($amount);

// Ordinary comment
// /pal-intent: second
// pal-intent: third
charge(2 * $amount);
// /pal-intent: third
// pal-intent: marked
// pal-anchor: nested
charge($amount);
// /pal-intent: marked

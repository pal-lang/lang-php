<?php
function checkout($cart) {
    $cart->total();
    charge(amount, cart);
    send(receipt(cart));
    $cart->owner;
}
class Shop {
    public function pay() { charge(); }
}
setup();

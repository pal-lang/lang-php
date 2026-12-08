<?php
class Cart extends Base {
    public int $count = 0;
    function total(array $items): int { return count($items); }
    private function _reset(): void {}
}

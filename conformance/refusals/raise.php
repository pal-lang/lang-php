<?php

function withdraw($account, $amount)
{
    if ($amount > $account->balance) {
        throw new Exception("insufficient funds");
    }
    return $account->balance - $amount;
}

function balance($account)
{
    return $account->balance;
}

<?php
namespace Fixture;

use vendor\mail\client as mail;

function send() {
    mail::post();
}

<?php

namespace App\Support;

final class Money
{
    /** 18500 => "$185.00" */
    public static function usd(?int $cents): string
    {
        return '$'.number_format(($cents ?? 0) / 100, 2);
    }
}

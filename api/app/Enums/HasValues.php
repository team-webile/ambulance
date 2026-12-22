<?php

namespace App\Enums;

trait HasValues
{
    /**
     * The string values of the given cases, or of every case.
     *
     * @param  list<self>|null  $cases
     * @return list<string>
     */
    public static function values(?array $cases = null): array
    {
        return array_column($cases ?? self::cases(), 'value');
    }
}

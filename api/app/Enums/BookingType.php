<?php

namespace App\Enums;

enum BookingType: string
{
    use HasValues;

    /** Patient transport from a pickup address to a destination or hospital. */
    case Personal = 'personal';

    /** Standby cover at an event, at one address for a time window. */
    case Event = 'event';

    public function label(): string
    {
        return match ($this) {
            self::Personal => 'Patient transport',
            self::Event => 'Event cover',
        };
    }
}

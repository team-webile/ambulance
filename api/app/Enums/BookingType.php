<?php

namespace App\Enums;

enum BookingType: string
{
    use HasValues;

    case Personal = 'personal';
    case Event = 'event';
}

<?php

namespace App\Enums;

enum UserRole: string
{
    use HasValues;

    case Customer = 'customer';
    case Driver = 'driver';
    case Admin = 'admin';
}

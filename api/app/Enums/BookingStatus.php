<?php

namespace App\Enums;

enum BookingStatus: string
{
    use HasValues;

    case Requested = 'requested';
    case Declined = 'declined';
    case Quoted = 'quoted';
    case Confirmed = 'confirmed';
    case Assigned = 'assigned';
    case InProgress = 'in_progress';
    case Completed = 'completed';
    case Cancelled = 'cancelled';
}

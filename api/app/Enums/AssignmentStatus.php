<?php

namespace App\Enums;

enum AssignmentStatus: string
{
    use HasValues;

    case Assigned = 'assigned';
    case EnRoute = 'en_route';
    case OnScene = 'on_scene';
    case Transporting = 'transporting';
    case Completed = 'completed';
}

<?php

namespace App\Enums;

enum AmbulanceStatus: string
{
    use HasValues;

    case Available = 'available';
    case OnJob = 'on_job';
    case OutOfService = 'out_of_service';
}

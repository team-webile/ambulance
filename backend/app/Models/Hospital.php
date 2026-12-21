<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Hospital extends Model
{
    protected $fillable = [ 'hsp_name', 'address','hsp_latitude', 'hsp_longitude' ];

    protected $casts = [
        'hsp_name'          => 'string',
        'hsp_latitude'      => 'string',
        'hsp_longitude'     => 'string'
    ];
}

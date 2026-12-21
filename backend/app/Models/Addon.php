<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Addon extends Model
{
    protected $table = 'addons'; // Replace 'your_table_name' with the actual table name

    protected $fillable = ['name', 'fee','type','status'];

    protected $casts = [
        'name'     => 'string',
        'fee'      => 'string',
        'type'      => 'string',
    ];
}

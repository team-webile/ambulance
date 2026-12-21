<?php

namespace App\Models;

use App\Enums\AmbulanceStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['call_sign', 'plate_number', 'type', 'status', 'notes'])]
class Ambulance extends Model
{
    protected $attributes = ['status' => 'available'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['status' => AmbulanceStatus::class];
    }

    /**
     * @return HasMany<BookingAssignment, $this>
     */
    public function assignments(): HasMany
    {
        return $this->hasMany(BookingAssignment::class);
    }
}

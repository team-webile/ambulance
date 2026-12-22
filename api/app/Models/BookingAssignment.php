<?php

namespace App\Models;

use App\Enums\AssignmentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

/**
 * One ambulance and its driver on a booking.
 */
#[Fillable(['ambulance_id', 'driver_id'])]
class BookingAssignment extends Model
{
    protected $attributes = ['status' => 'assigned'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => AssignmentStatus::class,
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * @return BelongsTo<Ambulance, $this>
     */
    public function ambulance(): BelongsTo
    {
        return $this->belongsTo(Ambulance::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function driver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    /**
     * @return HasMany<AssignmentLocation, $this>
     */
    public function locations(): HasMany
    {
        return $this->hasMany(AssignmentLocation::class, 'assignment_id');
    }

    /**
     * @return MorphMany<StatusHistory, $this>
     */
    public function history(): MorphMany
    {
        return $this->morphMany(StatusHistory::class, 'subject')->oldest('id');
    }
}

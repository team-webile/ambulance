<?php

namespace App\Models;

use App\Casts\AsGeoPoint;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['location', 'heading', 'speed', 'accuracy', 'recorded_at'])]
class AssignmentLocation extends Model
{
    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'location' => AsGeoPoint::class,
            'heading' => 'float',
            'speed' => 'float',
            'accuracy' => 'float',
            'recorded_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<BookingAssignment, $this>
     */
    public function assignment(): BelongsTo
    {
        return $this->belongsTo(BookingAssignment::class, 'assignment_id');
    }
}

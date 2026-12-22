<?php

namespace App\Models;

use App\Casts\AsGeoPoint;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['location', 'heading', 'speed', 'accuracy', 'recorded_at'])]
class AssignmentLocation extends Model
{
    use MassPrunable;

    public $timestamps = false;

    /**
     * GPS history older than LOCATION_RETENTION_DAYS is deleted by the daily model:prune run.
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()->where('recorded_at', '<', now()->subDays((int) config('app.location_retention_days')));
    }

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

<?php

namespace App\Models;

use App\Casts\AsGeoPoint;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'address', 'location', 'phone', 'is_active'])]
class Hospital extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'location' => AsGeoPoint::class,
            'is_active' => 'boolean',
        ];
    }

    /**
     * @param  Builder<Hospital>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }
}

<?php

namespace App\Casts;

use App\Support\GeoPoint;
use App\Support\GeoPointExpression;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;
use InvalidArgumentException;

/**
 * Casts a PostGIS geography(Point) column to and from App\Support\GeoPoint.
 *
 * Accepts a GeoPoint, a ['lat' => ..., 'lng' => ...] array or null, and rejects anything else.
 *
 * @implements CastsAttributes<GeoPoint|null, mixed>
 */
class AsGeoPoint implements CastsAttributes
{
    public function get(Model $model, string $key, mixed $value, array $attributes): ?GeoPoint
    {
        if ($value === null) {
            return null;
        }

        if ($value instanceof GeoPointExpression) {
            return $value->point;
        }

        return GeoPoint::fromEwkbHex($value);
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): ?GeoPointExpression
    {
        if ($value === null) {
            return null;
        }

        if (is_array($value)) {
            $value = new GeoPoint((float) $value['lat'], (float) $value['lng']);
        }

        if (! $value instanceof GeoPoint) {
            throw new InvalidArgumentException("The {$key} attribute must be a GeoPoint or a lat/lng array.");
        }

        return new GeoPointExpression($value);
    }
}

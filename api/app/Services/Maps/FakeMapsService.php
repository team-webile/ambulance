<?php

namespace App\Services\Maps;

use App\Support\GeoPoint;

/**
 * Offline stand-in for local development and tests, used when no Google key is set.
 * Never used in production (see AppServiceProvider).
 */
class FakeMapsService implements MapsService
{
    /** @var array<string, array{string, string, float, float}> */
    private const PLACES = [
        'fake-1' => ['100 Main Street', 'Springfield', 40.7128, -74.0060],
        'fake-2' => ['200 Park Avenue', 'Springfield', 40.7306, -73.9866],
        'fake-3' => ['City Stadium', '1 Stadium Way, Springfield', 40.8296, -73.9262],
        'fake-4' => ['Riverside Park', 'Riverside Drive, Springfield', 40.8010, -73.9720],
        'fake-5' => ['Convention Center', '655 West Street, Springfield', 40.7577, -74.0027],
    ];

    public function autocomplete(string $input, ?string $sessionToken = null, ?GeoPoint $near = null): array
    {
        $needle = mb_strtolower(trim($input));
        $matches = [];

        foreach (self::PLACES as $id => [$title, $subtitle]) {
            if ($needle === '' || str_contains(mb_strtolower("{$title} {$subtitle}"), $needle)) {
                $matches[] = new PlaceSuggestion($id, $title, $subtitle);
            }
        }

        return $matches;
    }

    public function place(string $placeId, ?string $sessionToken = null): ?Place
    {
        if (! isset(self::PLACES[$placeId])) {
            return null;
        }

        [$title, $subtitle, $lat, $lng] = self::PLACES[$placeId];

        return new Place($placeId, "{$title}, {$subtitle}", new GeoPoint($lat, $lng));
    }

    /**
     * Straight-line distance at an average of 40 km/h.
     */
    public function route(GeoPoint $from, GeoPoint $to): ?Route
    {
        $earthRadius = 6371000;
        $dLat = deg2rad($to->lat - $from->lat);
        $dLng = deg2rad($to->lng - $from->lng);
        $a = sin($dLat / 2) ** 2 + cos(deg2rad($from->lat)) * cos(deg2rad($to->lat)) * sin($dLng / 2) ** 2;
        $meters = (int) round($earthRadius * 2 * atan2(sqrt($a), sqrt(1 - $a)));

        return new Route($meters, (int) round($meters / (40000 / 3600)));
    }
}

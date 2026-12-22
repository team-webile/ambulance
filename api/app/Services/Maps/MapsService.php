<?php

namespace App\Services\Maps;

use App\Support\GeoPoint;

/**
 * Address search and driving distance. Calls go through the API so the Google key never ships in an app.
 */
interface MapsService
{
    /**
     * @return list<PlaceSuggestion>
     */
    public function autocomplete(string $input, ?string $sessionToken = null, ?GeoPoint $near = null): array;

    public function place(string $placeId, ?string $sessionToken = null): ?Place;

    /**
     * Driving route between two points, or null when it can't be worked out.
     */
    public function route(GeoPoint $from, GeoPoint $to): ?Route;
}

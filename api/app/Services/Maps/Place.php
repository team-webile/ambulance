<?php

namespace App\Services\Maps;

use App\Support\GeoPoint;

final readonly class Place
{
    public function __construct(
        public string $placeId,
        public string $address,
        public GeoPoint $location,
    ) {}

    /**
     * @return array{place_id: string, address: string, lat: float, lng: float}
     */
    public function toArray(): array
    {
        return ['place_id' => $this->placeId, 'address' => $this->address, ...$this->location->toArray()];
    }
}

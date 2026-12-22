<?php

namespace App\Services\Maps;

final readonly class Route
{
    public function __construct(
        public int $distanceMeters,
        public int $durationSeconds,
    ) {}
}

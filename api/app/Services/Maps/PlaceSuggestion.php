<?php

namespace App\Services\Maps;

final readonly class PlaceSuggestion
{
    public function __construct(
        public string $placeId,
        public string $title,
        public ?string $subtitle,
    ) {}

    /**
     * @return array{place_id: string, title: string, subtitle: string|null}
     */
    public function toArray(): array
    {
        return ['place_id' => $this->placeId, 'title' => $this->title, 'subtitle' => $this->subtitle];
    }
}

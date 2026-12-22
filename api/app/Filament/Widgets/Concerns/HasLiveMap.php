<?php

namespace App\Filament\Widgets\Concerns;

use Illuminate\Contracts\View\View;

/**
 * A list of positions, drawn on a Google map when GOOGLE_MAPS_BROWSER_KEY is set, refreshed every 10 seconds.
 *
 * Each marker: id, title, subtitle, status, lat, lng, seen (e.g. "2 minutes ago"), stale, url (optional link).
 */
trait HasLiveMap
{
    /**
     * @return list<array{id: string, title: string, subtitle: string, status: string, lat: float|null, lng: float|null, seen: string|null, stale: bool, url: string|null}>
     */
    abstract protected function markers(): array;

    /**
     * Fixed places to show with the markers (for example a booking's pickup and drop-off).
     *
     * @return list<array{label: string, title: string, lat: float, lng: float}>
     */
    protected function places(): array
    {
        return [];
    }

    abstract protected function heading(): string;

    abstract protected function emptyMessage(): string;

    /**
     * Called by wire:poll. The list re-renders by itself; the map lives outside Livewire, so it is sent the new markers.
     */
    public function refreshMap(): void
    {
        $this->dispatch('aaml-live-map', id: $this->getId(), markers: $this->mappable($this->markers()));
    }

    public function render(): View
    {
        $markers = $this->markers();

        return view('filament.widgets.live-map', [
            'heading' => $this->heading(),
            'emptyMessage' => $this->emptyMessage(),
            'markers' => $markers,
            'mapMarkers' => $this->mappable($markers),
            'places' => $this->places(),
            'browserKey' => config('services.google_maps.browser_key') ?: null,
        ]);
    }

    /**
     * @param  list<array<string, mixed>>  $markers
     * @return list<array<string, mixed>>
     */
    private function mappable(array $markers): array
    {
        return array_values(array_filter($markers, fn (array $m) => $m['lat'] !== null && $m['lng'] !== null));
    }
}

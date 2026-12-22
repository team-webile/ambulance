<?php

namespace App\Filament\Resources\Bookings\Widgets;

use App\Filament\Support\BookingDisplay;
use App\Filament\Widgets\Concerns\HasLiveMap;
use App\Models\Booking;
use App\Services\Tracking\CrewTracker;
use Filament\Widgets\Widget;
use Illuminate\Support\Carbon;

/**
 * The booking's crews while they are on the job, with their ETA. Shown on the booking page.
 */
class CrewMap extends Widget
{
    use HasLiveMap;

    protected static bool $isDiscovered = false;

    protected static ?bool $isLazyLoaded = false;

    protected int|string|array $columnSpan = 'full';

    public ?Booking $record = null;

    protected function heading(): string
    {
        return 'Live tracking';
    }

    protected function emptyMessage(): string
    {
        return 'Crews show here once they set off.';
    }

    protected function markers(): array
    {
        if ($this->record === null) {
            return [];
        }

        $crews = app(CrewTracker::class)->forBooking($this->record);

        return collect($crews)
            ->filter(fn (array $crew) => ! in_array($crew['status'], ['completed', 'cancelled'], true))
            ->map(function (array $crew): array {
                $seenAt = isset($crew['position']['recorded_at']) ? Carbon::parse($crew['position']['recorded_at']) : null;
                $eta = $crew['eta'] ? ' · '.($crew['eta']['target'] === 'pickup' ? 'at pickup in ' : 'at drop-off in ').BookingDisplay::duration($crew['eta']['seconds']) : '';

                return [
                    'id' => "crew-{$crew['assignment_id']}",
                    'title' => "{$crew['call_sign']} · {$crew['driver_name']}",
                    'subtitle' => $crew['status_label'].$eta,
                    'status' => $crew['status_label'],
                    'lat' => $crew['position']['lat'] ?? null,
                    'lng' => $crew['position']['lng'] ?? null,
                    'seen' => $seenAt?->diffForHumans(),
                    'stale' => $seenAt === null || $seenAt->lt(now()->subMinutes(5)),
                    'url' => null,
                ];
            })->values()->all();
    }

    /**
     * @return list<array{label: string, title: string, lat: float, lng: float}>
     */
    protected function places(): array
    {
        if ($this->record === null) {
            return [];
        }

        $places = [[
            'label' => 'A',
            'title' => $this->record->pickup_address,
            'lat' => $this->record->pickup_location->lat,
            'lng' => $this->record->pickup_location->lng,
        ]];

        if ($this->record->dropoff_location !== null) {
            $places[] = [
                'label' => 'B',
                'title' => (string) $this->record->dropoff_address,
                'lat' => $this->record->dropoff_location->lat,
                'lng' => $this->record->dropoff_location->lng,
            ];
        }

        return $places;
    }
}

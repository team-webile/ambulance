<?php

namespace App\Services\Tracking;

use App\Enums\AssignmentStatus;
use App\Models\AssignmentLocation;
use App\Models\Booking;
use App\Models\BookingAssignment;
use App\Services\Maps\MapsService;
use App\Support\GeoPoint;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

/**
 * Where each crew on a booking is and when it should arrive.
 *
 * A crew's position is only shared while it is on the job (on the way, on scene or transporting),
 * never before it sets off or after it finishes.
 */
class CrewTracker
{
    /** Google Routes is called at most once a minute per crew. */
    private const ETA_EVERY_SECONDS = 60;

    public function __construct(private readonly MapsService $maps) {}

    /**
     * @return list<array<string, mixed>>
     */
    public function forBooking(Booking $booking): array
    {
        $crews = $booking->assignments()
            ->with(['ambulance', 'driver'])
            ->where('status', '!=', AssignmentStatus::Cancelled->value)
            ->oldest('id')
            ->get();

        return $crews->map(fn (BookingAssignment $crew) => $this->crew($crew))->values()->all();
    }

    /**
     * The tracking view of one crew. Expects ambulance and driver to be loaded.
     *
     * @return array<string, mixed>
     */
    public function crew(BookingAssignment $crew, ?AssignmentLocation $latest = null): array
    {
        $sharing = $crew->status->isUnderway();

        if ($sharing && $latest === null) {
            $latest = $crew->locations()->latest('recorded_at')->first();
        }

        return [
            'assignment_id' => $crew->id,
            'booking_id' => $crew->booking_id,
            'call_sign' => $crew->ambulance->call_sign,
            'driver_name' => strtok($crew->driver->name, ' ') ?: $crew->driver->name,
            'status' => $crew->status->value,
            'status_label' => $crew->status->label(),
            'position' => $sharing && $latest ? [
                'lat' => $latest->location->lat,
                'lng' => $latest->location->lng,
                'heading' => $latest->heading,
                'speed' => $latest->speed,
                'recorded_at' => $latest->recorded_at->toIso8601ZuluString(),
            ] : null,
            'eta' => $sharing ? $this->cachedEta($crew) : null,
        ];
    }

    /**
     * Works out a new ETA from the crew's latest position, unless one was worked out in the last minute
     * for the same leg of the job. Expects booking to be loaded.
     */
    public function refreshEta(BookingAssignment $crew, GeoPoint $from): void
    {
        $target = $this->target($crew);

        if ($target === null) {
            Cache::forget($this->etaKey($crew));

            return;
        }

        $cached = $this->cachedEta($crew);
        $fresh = $cached !== null
            && $cached['target'] === $target['name']
            && Carbon::parse($cached['updated_at'])->gt(now()->subSeconds(self::ETA_EVERY_SECONDS));

        if ($fresh) {
            return;
        }

        $route = $this->maps->route($from, $target['point']);

        if ($route === null) {
            return;
        }

        Cache::put($this->etaKey($crew), [
            'target' => $target['name'],
            'seconds' => $route->durationSeconds,
            'distance_m' => $route->distanceMeters,
            'updated_at' => now()->toIso8601ZuluString(),
        ], now()->addHours(6));
    }

    /**
     * @return array{target: string, seconds: int, distance_m: int, updated_at: string}|null
     */
    private function cachedEta(BookingAssignment $crew): ?array
    {
        /** @var array{target: string, seconds: int, distance_m: int, updated_at: string}|null $eta */
        $eta = Cache::get($this->etaKey($crew));
        $target = $this->targetName($crew->status);

        // An ETA for the previous leg (for example to the pickup once the patient is on board) is stale.
        return $eta !== null && $eta['target'] === $target ? $eta : null;
    }

    /**
     * @return array{name: string, point: GeoPoint}|null
     */
    private function target(BookingAssignment $crew): ?array
    {
        $name = $this->targetName($crew->status);
        $point = match ($name) {
            'pickup' => $crew->booking->pickup_location,
            'dropoff' => $crew->booking->dropoff_location,
            default => null,
        };

        return $name !== null && $point !== null ? ['name' => $name, 'point' => $point] : null;
    }

    private function targetName(AssignmentStatus $status): ?string
    {
        return match ($status) {
            AssignmentStatus::EnRoute => 'pickup',
            AssignmentStatus::Transporting => 'dropoff',
            default => null,
        };
    }

    private function etaKey(BookingAssignment $crew): string
    {
        return "aaml:eta:{$crew->id}";
    }
}

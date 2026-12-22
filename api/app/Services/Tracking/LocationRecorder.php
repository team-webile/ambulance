<?php

namespace App\Services\Tracking;

use App\Enums\AssignmentStatus;
use App\Events\CrewLocationUpdated;
use App\Models\AssignmentLocation;
use App\Models\BookingAssignment;
use App\Models\User;
use App\Support\GeoPoint;
use App\Support\GeoPointExpression;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Stores the GPS points a driver's phone sends. Points are queued on the phone and arrive in batches,
 * sometimes late or twice, so the order and duplicates are sorted out here.
 */
class LocationRecorder
{
    public function __construct(private readonly CrewTracker $tracker) {}

    /**
     * @param  list<array{lat: float|int|string, lng: float|int|string, heading?: float|int|string|null, speed?: float|int|string|null, accuracy?: float|int|string|null, recorded_at: string}>  $points
     * @return int how many points were stored against the driver's current job
     */
    public function record(User $driver, array $points): int
    {
        $points = collect($points)
            ->map(fn (array $p) => [
                'location' => new GeoPoint((float) $p['lat'], (float) $p['lng']),
                'heading' => isset($p['heading']) ? (float) $p['heading'] : null,
                'speed' => isset($p['speed']) ? (float) $p['speed'] : null,
                'accuracy' => isset($p['accuracy']) ? (float) $p['accuracy'] : null,
                'recorded_at' => Carbon::parse($p['recorded_at'])->utc(),
            ])
            // A phone clock can be a little ahead. Anything older than a day is no use to anyone.
            ->filter(fn (array $p) => $p['recorded_at']->between(now()->subDay(), now()->addMinutes(2)))
            ->sortBy(fn (array $p) => $p['recorded_at']->getTimestamp())
            ->values();

        if ($points->isEmpty()) {
            return 0;
        }

        $latest = $points->last();

        // One conditional update, so a late batch never moves the driver back to an older position.
        User::query()
            ->whereKey($driver->id)
            ->where(fn ($query) => $query->whereNull('last_location_at')->orWhere('last_location_at', '<', $latest['recorded_at']))
            ->update(['last_location' => new GeoPointExpression($latest['location']), 'last_location_at' => $latest['recorded_at']]);

        $crew = BookingAssignment::query()
            ->with(['booking', 'ambulance', 'driver'])
            ->where('driver_id', $driver->id)
            ->whereIn('status', AssignmentStatus::values(AssignmentStatus::underway()))
            ->first();

        if ($crew === null || $crew->started_at === null) {
            return 0;
        }

        // A minute's grace for a phone clock that runs a little behind the server's.
        $startedAt = $crew->started_at->copy()->subMinute();
        $jobPoints = $points->filter(fn (array $p) => $p['recorded_at']->gte($startedAt))->values();

        if ($jobPoints->isEmpty()) {
            return 0;
        }

        // A retried batch sends the same points again: skip times already stored for this job.
        $known = AssignmentLocation::query()
            ->where('assignment_id', $crew->id)
            ->whereIn('recorded_at', $jobPoints->pluck('recorded_at')->all())
            ->pluck('recorded_at')
            ->map(fn ($at) => Carbon::parse($at)->getTimestamp())
            ->all();

        $new = $jobPoints->reject(fn (array $p) => in_array($p['recorded_at']->getTimestamp(), $known, true))->values();

        if ($new->isEmpty()) {
            return 0;
        }

        DB::transaction(function () use ($crew, $new): void {
            foreach ($new as $point) {
                $crew->locations()->create($point);
            }
        });

        $newest = $crew->locations()->latest('recorded_at')->first();

        if ($newest !== null) {
            $this->tracker->refreshEta($crew, $newest->location);
            CrewLocationUpdated::dispatch($crew->booking_id, $this->tracker->crew($crew, $newest));
        }

        return $new->count();
    }
}

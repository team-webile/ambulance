<?php

namespace App\Filament\Widgets;

use App\Enums\AssignmentStatus;
use App\Enums\UserRole;
use App\Filament\Resources\Bookings\BookingResource;
use App\Filament\Widgets\Concerns\HasLiveMap;
use App\Models\BookingAssignment;
use App\Models\User;
use Filament\Widgets\Widget;

/**
 * Every on-duty driver's last known position, with the job they are on. Shown on the dashboard and the Live map page.
 */
class FleetMap extends Widget
{
    use HasLiveMap;

    protected static ?int $sort = 1;

    protected static ?bool $isLazyLoaded = false;

    protected int|string|array $columnSpan = 'full';

    protected function heading(): string
    {
        return 'Live fleet';
    }

    protected function emptyMessage(): string
    {
        return 'No drivers are on duty.';
    }

    protected function markers(): array
    {
        $drivers = User::query()
            ->where('role', UserRole::Driver->value)
            ->where('is_active', true)
            ->where('on_duty', true)
            ->with(['assignments' => fn ($q) => $q
                ->whereIn('status', AssignmentStatus::values(AssignmentStatus::underway()))
                ->with(['ambulance', 'booking'])])
            ->orderBy('name')
            ->get();

        return $drivers->map(function (User $driver): array {
            /** @var BookingAssignment|null $job */
            $job = $driver->assignments->first();
            $seenAt = $driver->last_location_at;

            return [
                'id' => "driver-{$driver->id}",
                'title' => $job ? "{$job->ambulance->call_sign} · {$driver->name}" : $driver->name,
                'subtitle' => $job ? "{$job->booking->reference} · {$job->status->label()}" : 'Available',
                'status' => $job ? $job->status->label() : 'On duty, no job',
                'lat' => $driver->last_location?->lat,
                'lng' => $driver->last_location?->lng,
                'seen' => $seenAt?->diffForHumans(),
                'stale' => $seenAt === null || $seenAt->lt(now()->subMinutes(5)),
                'url' => $job ? BookingResource::getUrl('view', ['record' => $job->booking_id]) : null,
            ];
        })->values()->all();
    }
}

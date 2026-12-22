<?php

namespace App\Http\Controllers\Api\V1\Driver;

use App\Exceptions\InvalidBookingTransition;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreLocationsRequest;
use App\Models\BookingAssignment;
use App\Services\Tracking\LocationRecorder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class LocationController extends Controller
{
    /**
     * A batch of GPS points from the driver's phone. Only accepted while the driver is on duty.
     */
    public function __invoke(StoreLocationsRequest $request, LocationRecorder $recorder): JsonResponse
    {
        Gate::authorize('viewAny', BookingAssignment::class);
        $driver = $request->user();

        if (! $driver->on_duty) {
            throw InvalidBookingTransition::because('Go on duty to share your location.');
        }

        /** @var list<array{lat: float, lng: float, heading?: float|null, speed?: float|null, accuracy?: float|null, recorded_at: string}> $points */
        $points = $request->validated('points');

        return response()->json(['stored' => $recorder->record($driver, $points)]);
    }
}

<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\Tracking\CrewTracker;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class TrackingController extends Controller
{
    /**
     * Each crew's latest position and ETA. The fallback when the app's live connection drops.
     */
    public function __invoke(Booking $booking, CrewTracker $tracker): JsonResponse
    {
        Gate::authorize('view', $booking);

        return response()->json(['data' => $tracker->forBooking($booking)]);
    }
}

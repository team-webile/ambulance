<?php

namespace App\Http\Controllers\Api\V1\Driver;

use App\Enums\AssignmentStatus;
use App\Exceptions\InvalidBookingTransition;
use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\BookingAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class DutyController extends Controller
{
    /**
     * Go on or off duty. A driver can't go off duty in the middle of a job.
     */
    public function __invoke(Request $request): UserResource
    {
        Gate::authorize('viewAny', BookingAssignment::class);
        $validated = $request->validate(['on_duty' => ['required', 'boolean']]);
        $driver = $request->user();

        if (! $validated['on_duty']) {
            $underway = $driver->assignments()->whereIn('status', AssignmentStatus::values(AssignmentStatus::underway()))->exists();

            if ($underway) {
                throw InvalidBookingTransition::because('Complete your current job before going off duty.');
            }
        }

        $driver->forceFill(['on_duty' => (bool) $validated['on_duty']])->save();

        return new UserResource($driver);
    }
}

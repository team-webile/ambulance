<?php

namespace App\Http\Controllers\Api\V1\Driver;

use App\Enums\AssignmentStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\DriverJobResource;
use App\Models\BookingAssignment;
use App\Services\DispatchWorkflow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * The signed-in driver's jobs (their assignments).
 */
class JobController extends Controller
{
    private const RELATIONS = ['ambulance', 'booking.customer', 'booking.hospital', 'booking.eventCategory', 'booking.selectedAddons.addon'];

    /**
     * ?scope=active (default): assigned and underway jobs, soonest first, not paginated (a driver has a handful).
     * ?scope=past: completed and cancelled jobs, newest first, 20 per page.
     */
    public function index(Request $request): AnonymousResourceCollection|JsonResponse
    {
        Gate::authorize('viewAny', BookingAssignment::class);
        $request->validate(['scope' => ['sometimes', Rule::in(['active', 'past'])]]);

        $active = $request->input('scope', 'active') === 'active';

        $query = $request->user()->assignments()
            ->with(self::RELATIONS)
            ->join('bookings', 'bookings.id', '=', 'booking_assignments.booking_id')
            ->select('booking_assignments.*')
            ->whereIn('booking_assignments.status', AssignmentStatus::values($active ? AssignmentStatus::active() : [AssignmentStatus::Completed, AssignmentStatus::Cancelled]))
            ->orderBy('bookings.starts_at', $active ? 'asc' : 'desc')
            ->orderBy('booking_assignments.id');

        if ($active) {
            return response()->json(['data' => DriverJobResource::collection($query->limit(100)->get())]);
        }

        return DriverJobResource::collection($query->paginate(20));
    }

    public function show(BookingAssignment $assignment): DriverJobResource
    {
        Gate::authorize('view', $assignment);

        return new DriverJobResource($assignment->load([...self::RELATIONS, 'booking.assignments.ambulance', 'booking.assignments.driver', 'history']));
    }

    /**
     * Body: {"status": "en_route"}. Only the job's next status is accepted; sending the current one again is a no-op.
     */
    public function updateStatus(Request $request, BookingAssignment $assignment, DispatchWorkflow $workflow): DriverJobResource
    {
        Gate::authorize('update', $assignment);
        $validated = $request->validate(['status' => ['required', Rule::enum(AssignmentStatus::class)]]);

        $workflow->advance($assignment, AssignmentStatus::from($validated['status']), $request->user());

        return $this->show($assignment->refresh());
    }
}

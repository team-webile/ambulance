<?php

namespace App\Http\Controllers\Api\V1;

use App\Actions\CreateBooking;
use App\Enums\BookingStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\CancelBookingRequest;
use App\Http\Requests\Api\V1\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Services\BookingWorkflow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    private const RELATIONS = ['hospital', 'eventCategory', 'selectedAddons.addon', 'settledPayment'];

    /**
     * Extra relations for a single booking.
     */
    private const DETAIL = ['history', 'assignments.ambulance', 'assignments.driver'];

    /**
     * The customer's own bookings. ?scope=active (default) or ?scope=past.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Booking::class);
        $request->validate(['scope' => ['sometimes', Rule::in(['active', 'past'])]]);

        $active = $request->input('scope', 'active') === 'active';

        $bookings = $request->user()->bookings()
            ->with(self::RELATIONS)
            ->whereIn('status', $active ? BookingStatus::active() : BookingStatus::finished())
            ->orderBy('starts_at', $active ? 'asc' : 'desc')
            ->paginate(20);

        return BookingResource::collection($bookings);
    }

    public function store(StoreBookingRequest $request, CreateBooking $createBooking): JsonResponse
    {
        Gate::authorize('create', Booking::class);

        $booking = $createBooking->handle($request->user(), $request->validated());

        return (new BookingResource($booking->load([...self::RELATIONS, ...self::DETAIL])))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Booking $booking): BookingResource
    {
        Gate::authorize('view', $booking);

        return new BookingResource($booking->load([...self::RELATIONS, ...self::DETAIL]));
    }

    public function cancel(CancelBookingRequest $request, Booking $booking, BookingWorkflow $workflow): BookingResource
    {
        Gate::authorize('cancel', $booking);

        $workflow->cancel($booking, $request->user(), $request->validated('reason'));

        return new BookingResource($booking->load([...self::RELATIONS, ...self::DETAIL]));
    }
}

<?php

namespace App\Events;

use App\Enums\BookingStatus;
use App\Models\Booking;
use Illuminate\Contracts\Events\ShouldDispatchAfterCommit;
use Illuminate\Foundation\Events\Dispatchable;

/**
 * Fired by BookingWorkflow for every status change, including a new booking ($from null),
 * once the change is committed.
 */
class BookingStatusChanged implements ShouldDispatchAfterCommit
{
    use Dispatchable;

    public function __construct(
        public Booking $booking,
        public ?BookingStatus $from,
        public BookingStatus $to,
        public ?int $actorId,
    ) {}
}

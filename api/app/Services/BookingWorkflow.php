<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Events\BookingStatusChanged;
use App\Exceptions\InvalidBookingTransition;
use App\Models\Booking;
use App\Models\User;
use App\Support\AppSettings;
use Closure;
use Illuminate\Support\Facades\DB;

/**
 * The only place that changes a booking's status. Every change is checked against
 * BookingStatus::allowedNext(), runs under a row lock and is written to status_history.
 */
class BookingWorkflow
{
    public function quote(Booking $booking, User $admin, int $amountCents, ?string $note = null): Booking
    {
        if ($amountCents < 100) {
            throw InvalidBookingTransition::because('A quote must be at least $1.00.');
        }

        return $this->move($booking, BookingStatus::Quoted, $admin, $note, function (Booking $booking) use ($admin, $amountCents, $note): void {
            $booking->quote_amount_cents = $amountCents;
            $booking->quote_note = $note;
            $booking->quoted_at = now();
            $booking->quoted_by = $admin->id;
            $hours = AppSettings::quoteExpiryHours();
            $booking->quote_expires_at = $hours > 0 ? now()->addHours($hours) : null;
        });
    }

    public function decline(Booking $booking, User $admin, string $reason): Booking
    {
        return $this->move($booking, BookingStatus::Declined, $admin, $reason, function (Booking $booking) use ($reason): void {
            $booking->decline_reason = $reason;
        });
    }

    public function cancel(Booking $booking, User $actor, ?string $reason = null): Booking
    {
        if ($actor->role !== UserRole::Admin && ! $booking->status->customerCanCancel()) {
            throw InvalidBookingTransition::because('This booking is already paid. Please contact AAML to cancel it.');
        }

        return $this->move($booking, BookingStatus::Cancelled, $actor, $reason, function (Booking $booking) use ($actor, $reason): void {
            $booking->cancel_reason = $reason;
            $booking->cancelled_by = $actor->id;
            $booking->cancelled_at = now();
            DispatchWorkflow::cancelCrews($booking, $actor);
        });
    }

    /**
     * Every requested ambulance now has a crew. Called by DispatchWorkflow.
     */
    public function markCrewed(Booking $booking, User $admin): Booking
    {
        return $this->move($booking, BookingStatus::Assigned, $admin, 'All crews assigned');
    }

    /**
     * A crew was taken off before the job started. Called by DispatchWorkflow.
     */
    public function markShortOfCrew(Booking $booking, User $admin, string $note): Booking
    {
        return $this->move($booking, BookingStatus::Confirmed, $admin, $note);
    }

    /**
     * The first crew set off. Called by DispatchWorkflow.
     */
    public function markStarted(Booking $booking, User $driver, string $note): Booking
    {
        return $this->move($booking, BookingStatus::InProgress, $driver, $note);
    }

    /**
     * The last crew finished. Called by DispatchWorkflow.
     */
    public function markCompleted(Booking $booking, User $driver, string $note): Booking
    {
        return $this->move($booking, BookingStatus::Completed, $driver, $note);
    }

    /**
     * Called by PaymentWorkflow once Stripe confirms the payment. No user acts here.
     */
    public function confirmPayment(Booking $booking): Booking
    {
        return $this->move($booking, BookingStatus::Confirmed, null, 'Paid by card');
    }

    /**
     * Records the first status of a new booking.
     */
    public function recordCreated(Booking $booking, User $actor): void
    {
        $booking->history()->create([
            'from_status' => null,
            'to_status' => $booking->status->value,
            'actor_id' => $actor->id,
        ]);

        BookingStatusChanged::dispatch($booking, null, $booking->status, $actor->id);
    }

    /**
     * @param  (Closure(Booking): void)|null  $apply  extra changes saved together with the status
     */
    private function move(Booking $booking, BookingStatus $to, ?User $actor, ?string $note, ?Closure $apply = null): Booking
    {
        return DB::transaction(function () use ($booking, $to, $actor, $note, $apply): Booking {
            // Re-read under a lock so two admins (or an admin and the customer) can't race.
            $locked = Booking::query()->lockForUpdate()->findOrFail($booking->id);
            $from = $locked->status;

            if (! $from->canMoveTo($to)) {
                throw InvalidBookingTransition::between($from, $to);
            }

            $locked->status = $to;
            $apply?->__invoke($locked);
            $locked->save();

            $locked->history()->create([
                'from_status' => $from->value,
                'to_status' => $to->value,
                'actor_id' => $actor?->id,
                'note' => $note,
            ]);

            $booking->setRawAttributes($locked->getAttributes(), sync: true);
            BookingStatusChanged::dispatch($locked, $from, $to, $actor?->id);

            return $booking;
        });
    }
}

<?php

use App\Enums\BookingStatus;
use App\Exceptions\InvalidBookingTransition;
use App\Models\User;
use App\Services\BookingWorkflow;

beforeEach(function () {
    $this->workflow = app(BookingWorkflow::class);
    $this->admin = User::factory()->admin()->create();
    $this->customer = User::factory()->create();
});

it('quotes a request and logs who did it', function () {
    $booking = makeBooking($this->customer);

    $this->workflow->quote($booking, $this->admin, 25000, 'Includes oxygen');

    expect($booking->status)->toBe(BookingStatus::Quoted)
        ->and($booking->quote_amount_cents)->toBe(25000)
        ->and($booking->quoted_by)->toBe($this->admin->id)
        ->and($booking->history()->latest('id')->first())
        ->from_status->toBe('requested')
        ->to_status->toBe('quoted')
        ->actor_id->toBe($this->admin->id)
        ->note->toBe('Includes oxygen');
});

it('lets an admin revise a quote before payment', function () {
    $booking = makeBooking($this->customer);
    $this->workflow->quote($booking, $this->admin, 25000);
    $this->workflow->quote($booking, $this->admin, 30000);

    expect($booking->fresh()->quote_amount_cents)->toBe(30000);
});

it('rejects quotes under one dollar', function () {
    $this->workflow->quote(makeBooking($this->customer), $this->admin, 50);
})->throws(InvalidBookingTransition::class);

it('declines with a reason', function () {
    $booking = makeBooking($this->customer);
    $this->workflow->decline($booking, $this->admin, 'No crew available that day');

    expect($booking->fresh())
        ->status->toBe(BookingStatus::Declined)
        ->decline_reason->toBe('No crew available that day');
});

it('blocks changes that skip steps or reopen finished bookings', function () {
    $booking = makeBooking($this->customer);
    $this->workflow->decline($booking, $this->admin, 'Out of area');

    $this->workflow->quote($booking, $this->admin, 10000);
})->throws(InvalidBookingTransition::class);

it('checks the latest status, not a stale copy', function () {
    $booking = makeBooking($this->customer);
    $stale = $booking->fresh();
    $this->workflow->cancel($booking, $this->customer);

    $this->workflow->quote($stale, $this->admin, 10000);
})->throws(InvalidBookingTransition::class);

it('stops customers cancelling a paid booking but lets admins', function () {
    $booking = makeBooking($this->customer);
    $booking->status = BookingStatus::Confirmed;
    $booking->save();

    expect(fn () => $this->workflow->cancel($booking, $this->customer))->toThrow(InvalidBookingTransition::class);

    $this->workflow->cancel($booking, $this->admin, 'Customer called to cancel');
    expect($booking->fresh())
        ->status->toBe(BookingStatus::Cancelled)
        ->cancelled_by->toBe($this->admin->id);
});

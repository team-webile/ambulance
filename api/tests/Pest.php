<?php

use App\Enums\BookingType;
use App\Models\Ambulance;
use App\Models\Booking;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Services\Payments\FakePaymentGateway;
use App\Services\Payments\PaymentGateway;
use App\Support\GeoPoint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/**
 * A minimal valid booking for a customer.
 *
 * @param  array<string, mixed>  $attributes
 */
function makeBooking(User $customer, array $attributes = []): Booking
{
    return $customer->bookings()->create([
        'type' => BookingType::Personal,
        'pickup_address' => '1 Test Street',
        'pickup_location' => new GeoPoint(40.0, -74.0),
        'starts_at' => now()->addDay(),
        ...$attributes,
    ]);
}

/**
 * Swaps in a fresh fake Stripe for the test and returns it, so tests can inspect what was sent.
 */
function fakePayments(): FakePaymentGateway
{
    $gateway = new FakePaymentGateway;
    app()->instance(PaymentGateway::class, $gateway);

    return $gateway;
}

/**
 * A booking with a quote, ready to be paid.
 */
function makeQuotedBooking(User $customer, int $amountCents = 18500): Booking
{
    $booking = makeBooking($customer);
    app(BookingWorkflow::class)->quote($booking, User::factory()->admin()->create(), $amountCents);

    return $booking->refresh();
}

/**
 * A paid booking, ready for crews.
 *
 * @param  array<string, mixed>  $attributes
 */
function makeConfirmedBooking(?User $customer = null, array $attributes = []): Booking
{
    $booking = makeBooking($customer ?? User::factory()->create(), $attributes);
    $workflow = app(BookingWorkflow::class);
    $workflow->quote($booking, User::factory()->admin()->create(), 18500);
    $workflow->confirmPayment($booking);

    return $booking->refresh();
}

function makeAmbulance(string $callSign = 'AAML-01'): Ambulance
{
    return Ambulance::query()->create(['call_sign' => $callSign, 'plate_number' => 'P-'.$callSign]);
}

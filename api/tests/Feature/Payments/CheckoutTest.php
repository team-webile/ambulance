<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Models\Payment;
use App\Models\User;
use App\Services\Payments\FakePaymentGateway;
use App\Services\Payments\PaymentWorkflow;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->gateway = fakePayments();
    $this->customer = User::factory()->create(['email' => 'jane@example.com']);
    Sanctum::actingAs($this->customer);
});

it('opens a checkout for the quoted price and records a pending payment', function () {
    $booking = makeQuotedBooking($this->customer, 18500);

    $response = $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertOk();

    $payment = Payment::query()->sole();
    expect($payment->booking_id)->toBe($booking->id)
        ->and($payment->amount_cents)->toBe(18500)
        ->and($payment->status)->toBe(PaymentStatus::Pending)
        ->and($response->json('url'))->toBe(route('fake-checkout.show', $payment->stripe_checkout_session_id));

    $session = FakePaymentGateway::session($payment->stripe_checkout_session_id);
    expect($session['success_url'])->toBe("http://localhost:8081/bookings/{$booking->id}?checkout=success")
        ->and($session['cancel_url'])->toBe("http://localhost:8081/bookings/{$booking->id}?checkout=cancelled");
});

it('sends the mobile app back through the API', function () {
    $booking = makeQuotedBooking($this->customer);

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'native'])->assertOk();

    $session = FakePaymentGateway::session(Payment::query()->sole()->stripe_checkout_session_id);
    expect($session['success_url'])->toBe(route('checkout.return', ['booking' => $booking->id, 'result' => 'success']));

    $this->get($session['success_url'])->assertRedirect("aaml://bookings/{$booking->id}?checkout=success");
});

it('closes the earlier checkout when the customer starts again, so they cannot pay twice', function () {
    $booking = makeQuotedBooking($this->customer);

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertOk();
    $first = Payment::query()->sole();
    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertOk();

    expect($this->gateway->expired)->toBe([$first->stripe_checkout_session_id])
        ->and($first->refresh()->status)->toBe(PaymentStatus::Failed)
        ->and(Payment::query()->where('status', PaymentStatus::Pending)->count())->toBe(1);
});

it('waits when the earlier checkout can no longer be closed', function () {
    $booking = makeQuotedBooking($this->customer);
    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertOk();
    $this->gateway->failExpire = true;

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])
        ->assertConflict()
        ->assertJsonPath('message', 'A payment for this booking is being processed. Please wait a moment and refresh.');

    expect(Payment::query()->sole()->status)->toBe(PaymentStatus::Pending);
});

it('only opens a checkout for a booking waiting for payment', function (BookingStatus $status) {
    $booking = makeBooking($this->customer);
    $booking->forceFill(['status' => $status])->save();

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertConflict();

    expect(Payment::query()->count())->toBe(0);
})->with([BookingStatus::Requested, BookingStatus::Confirmed, BookingStatus::Cancelled, BookingStatus::Declined]);

it('lets only the booking customer pay', function () {
    $booking = makeQuotedBooking(User::factory()->create());

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->assertForbidden();
});

it('needs to know where to send the customer back', function () {
    $booking = makeQuotedBooking($this->customer);

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'desktop'])
        ->assertJsonValidationErrors('platform');
});

it('tells the app whether a booking can be paid and how it was paid', function () {
    $booking = makeQuotedBooking($this->customer, 18500);

    $this->getJson("/api/v1/bookings/{$booking->id}")
        ->assertJsonPath('can_pay', true)
        ->assertJsonPath('payment', null);

    $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web']);
    app(PaymentWorkflow::class)->completeCheckout(Payment::query()->sole()->stripe_checkout_session_id, 'pi_123');

    $this->getJson("/api/v1/bookings/{$booking->id}")
        ->assertJsonPath('status', 'confirmed')
        ->assertJsonPath('can_pay', false)
        ->assertJsonPath('can_cancel', false)
        ->assertJsonPath('payment.status', 'paid')
        ->assertJsonPath('payment.amount_cents', 18500);
});

it('simulates Stripe Checkout locally when no keys are set', function () {
    $booking = makeQuotedBooking($this->customer, 18500);
    $url = $this->postJson("/api/v1/bookings/{$booking->id}/checkout", ['platform' => 'web'])->json('url');
    $session = Payment::query()->sole()->stripe_checkout_session_id;

    $this->get($url)->assertOk()->assertSee('$185.00')->assertSee('No card is charged');

    $this->post(route('fake-checkout.pay', $session))
        ->assertRedirect("http://localhost:8081/bookings/{$booking->id}?checkout=success");

    expect($booking->refresh()->status)->toBe(BookingStatus::Confirmed);
    $this->get($url)->assertNotFound();
});

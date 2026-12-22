<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Services\Payments\PaymentWorkflow;
use Illuminate\Testing\TestResponse;

beforeEach(function () {
    config(['services.stripe.webhook_secret' => 'whsec_test']);
    $this->gateway = fakePayments();
    $this->customer = User::factory()->create();
    $this->booking = makeQuotedBooking($this->customer, 18500);
    app(PaymentWorkflow::class)->startCheckout($this->booking, $this->customer, 'web');
    $this->payment = Payment::query()->sole();
});

/**
 * Posts an event signed the way Stripe signs it.
 *
 * @param  array<string, mixed>  $object
 */
function stripeEvent(string $type, array $object, string $secret = 'whsec_test'): TestResponse
{
    $payload = json_encode(['id' => 'evt_test', 'object' => 'event', 'type' => $type, 'data' => ['object' => $object]]);
    $timestamp = time();
    $signature = hash_hmac('sha256', "{$timestamp}.{$payload}", $secret);

    return test()->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
        'HTTP_STRIPE_SIGNATURE' => "t={$timestamp},v1={$signature}",
        'CONTENT_TYPE' => 'application/json',
    ], $payload);
}

function sessionCompleted(string $sessionId, string $paymentStatus = 'paid'): TestResponse
{
    return stripeEvent('checkout.session.completed', [
        'id' => $sessionId,
        'object' => 'checkout.session',
        'payment_status' => $paymentStatus,
        'payment_intent' => 'pi_123',
    ]);
}

it('confirms the booking when Stripe reports the payment', function () {
    sessionCompleted($this->payment->stripe_checkout_session_id)->assertOk();

    $payment = $this->payment->refresh();
    expect($payment->status)->toBe(PaymentStatus::Paid)
        ->and($payment->stripe_payment_intent_id)->toBe('pi_123')
        ->and($payment->paid_at)->not->toBeNull()
        ->and($this->booking->refresh()->status)->toBe(BookingStatus::Confirmed);

    $last = $this->booking->history()->get()->last();
    expect($last->to_status)->toBe('confirmed')
        ->and($last->actor_id)->toBeNull()
        ->and($last->note)->toBe('Paid by card');
});

it('handles the same event twice without doing anything twice', function () {
    sessionCompleted($this->payment->stripe_checkout_session_id)->assertOk();
    sessionCompleted($this->payment->stripe_checkout_session_id)->assertOk();

    expect($this->booking->history()->where('to_status', 'confirmed')->count())->toBe(1)
        ->and($this->gateway->refunded)->toBe([]);
});

it('waits for the money when Checkout completes without it', function () {
    sessionCompleted($this->payment->stripe_checkout_session_id, 'unpaid')->assertOk();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Pending)
        ->and($this->booking->refresh()->status)->toBe(BookingStatus::Quoted);
});

it('refunds a payment for a booking that was cancelled while the customer was paying', function () {
    app(BookingWorkflow::class)->cancel($this->booking, $this->customer, 'Changed plans');

    sessionCompleted($this->payment->stripe_checkout_session_id)->assertOk();

    $payment = $this->payment->refresh();
    expect($this->gateway->refunded)->toBe(['pi_123'])
        ->and($payment->status)->toBe(PaymentStatus::Refunded)
        ->and($payment->refunded_by)->toBeNull()
        ->and($this->booking->refresh()->status)->toBe(BookingStatus::Cancelled);
});

it('refunds a payment made against an old quote', function () {
    app(BookingWorkflow::class)->quote($this->booking, User::factory()->admin()->create(), 25000);

    sessionCompleted($this->payment->stripe_checkout_session_id)->assertOk();

    expect($this->gateway->refunded)->toBe(['pi_123'])
        ->and($this->booking->refresh()->status)->toBe(BookingStatus::Quoted);
});

it('asks Stripe to retry when the automatic refund fails', function () {
    app(BookingWorkflow::class)->cancel($this->booking, $this->customer);
    $this->gateway->failRefund = true;

    sessionCompleted($this->payment->stripe_checkout_session_id)->assertServerError();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Pending);
});

it('marks an abandoned checkout as not paid', function () {
    stripeEvent('checkout.session.expired', ['id' => $this->payment->stripe_checkout_session_id, 'object' => 'checkout.session'])->assertOk();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Failed)
        ->and($this->booking->refresh()->status)->toBe(BookingStatus::Quoted);
});

it('records refunds made in the Stripe dashboard', function () {
    sessionCompleted($this->payment->stripe_checkout_session_id);

    stripeEvent('charge.refunded', ['id' => 'ch_1', 'object' => 'charge', 'refunded' => true, 'payment_intent' => 'pi_123'])->assertOk();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Refunded);
});

it('ignores partial refunds made in the Stripe dashboard', function () {
    sessionCompleted($this->payment->stripe_checkout_session_id);

    stripeEvent('charge.refunded', ['id' => 'ch_1', 'object' => 'charge', 'refunded' => false, 'payment_intent' => 'pi_123'])->assertOk();

    expect($this->payment->refresh()->status)->toBe(PaymentStatus::Paid);
});

it('ignores sessions and events it does not know', function () {
    sessionCompleted('cs_someone_else')->assertOk();
    stripeEvent('customer.created', ['id' => 'cus_1', 'object' => 'customer'])->assertOk();

    expect(Booking::query()->sole()->status)->toBe(BookingStatus::Quoted);
});

it('rejects events that Stripe did not sign', function () {
    stripeEvent('checkout.session.completed', [
        'id' => $this->payment->stripe_checkout_session_id,
        'payment_status' => 'paid',
        'payment_intent' => 'pi_forged',
    ], secret: 'whsec_wrong')->assertBadRequest();

    expect($this->booking->refresh()->status)->toBe(BookingStatus::Quoted);
});

it('refuses webhooks until the signing secret is set', function () {
    config(['services.stripe.webhook_secret' => null]);

    sessionCompleted($this->payment->stripe_checkout_session_id)->assertServiceUnavailable();
});

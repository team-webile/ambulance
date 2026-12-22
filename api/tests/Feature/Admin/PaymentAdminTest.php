<?php

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Filament\Resources\Bookings\Pages\ViewBooking;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use App\Services\Payments\PaymentWorkflow;
use Livewire\Livewire;

beforeEach(function () {
    $this->gateway = fakePayments();
    $this->admin = User::factory()->admin()->create(['name' => 'Ada Admin']);
    $this->actingAs($this->admin);
    $this->customer = User::factory()->create();
});

function paidBooking(User $customer): Booking
{
    $booking = makeQuotedBooking($customer, 18500);
    $session = app(PaymentWorkflow::class)->startCheckout($booking, $customer, 'web');
    app(PaymentWorkflow::class)->completeCheckout($session->id, 'pi_paid');

    return $booking->refresh();
}

it('shows how a booking was paid', function () {
    $booking = paidBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->assertOk()
        ->assertSee('Paid')
        ->assertSee('$185.00')
        ->assertSee('pi_paid');
});

it('shows that a quote is waiting for payment', function () {
    $booking = makeQuotedBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])->assertSee('Waiting for payment');
});

it('cancels a paid booking and refunds the customer', function () {
    $booking = paidBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('cancel', data: ['reason' => 'No crew available', 'refund' => true])
        ->assertHasNoActionErrors()
        ->assertNotified('Payment refunded.');

    $payment = Payment::query()->sole();
    expect($booking->refresh()->status)->toBe(BookingStatus::Cancelled)
        ->and($payment->status)->toBe(PaymentStatus::Refunded)
        ->and($payment->refunded_by)->toBe($this->admin->id)
        ->and($this->gateway->refunded)->toBe(['pi_paid']);
});

it('can cancel a paid booking without a refund and refund it later', function () {
    $booking = paidBooking($this->customer);

    $page = Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('cancel', data: ['reason' => 'Customer no-show', 'refund' => false]);

    expect(Payment::query()->sole()->status)->toBe(PaymentStatus::Paid)
        ->and($this->gateway->refunded)->toBe([]);

    $page->assertActionVisible('refund')->callAction('refund')->assertNotified('Payment refunded.');

    expect(Payment::query()->sole()->status)->toBe(PaymentStatus::Refunded);
});

it('keeps the refund button for an active paid booking hidden', function () {
    $booking = paidBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])->assertActionHidden('refund');
});

it('says so when Stripe refuses the refund, and keeps the booking cancelled', function () {
    $booking = paidBooking($this->customer);
    $this->gateway->failRefund = true;

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('cancel', data: ['reason' => 'No crew available', 'refund' => true])
        ->assertNotified('Refund failed')
        ->assertActionVisible('refund');

    expect($booking->refresh()->status)->toBe(BookingStatus::Cancelled)
        ->and(Payment::query()->sole()->status)->toBe(PaymentStatus::Paid);
});

it('does not offer a refund when nothing was paid', function () {
    $booking = makeQuotedBooking($this->customer);

    Livewire::test(ViewBooking::class, ['record' => $booking->getRouteKey()])
        ->callAction('cancel', data: ['reason' => 'Duplicate'])
        ->assertActionHidden('refund');

    expect($this->gateway->refunded)->toBe([]);
});

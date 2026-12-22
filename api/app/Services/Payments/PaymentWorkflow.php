<?php

namespace App\Services\Payments;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Exceptions\InvalidBookingTransition;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\User;
use App\Services\BookingWorkflow;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

/**
 * Card payments for quoted bookings. Only the Stripe webhook (completeCheckout) marks a payment
 * paid and confirms the booking; the customer's return from Checkout proves nothing.
 */
class PaymentWorkflow
{
    public function __construct(
        private readonly PaymentGateway $gateway,
        private readonly BookingWorkflow $bookings,
    ) {}

    /**
     * Opens a Checkout Session for the booking's current quote. Any earlier open session is
     * expired first, so a customer can never pay the same booking twice.
     *
     * @param  'web'|'native'  $platform  where Stripe sends the customer back to
     */
    public function startCheckout(Booking $booking, User $customer, string $platform): CheckoutSession
    {
        return DB::transaction(function () use ($booking, $customer, $platform): CheckoutSession {
            $locked = Booking::query()->lockForUpdate()->findOrFail($booking->id);

            if ($locked->status !== BookingStatus::Quoted || $locked->quote_amount_cents === null) {
                throw InvalidBookingTransition::because('This booking is not waiting for payment.');
            }

            if ($locked->quoteHasExpired()) {
                throw InvalidBookingTransition::because('This quote has expired. Please contact AAML for a new quote.');
            }

            foreach ($locked->payments()->where('status', PaymentStatus::Pending)->lockForUpdate()->get() as $open) {
                try {
                    $this->gateway->expireCheckoutSession($open->stripe_checkout_session_id);
                } catch (Throwable $e) {
                    // Most likely the customer has just paid it and the webhook is on its way.
                    report($e);

                    throw InvalidBookingTransition::because('A payment for this booking is being processed. Please wait a moment and refresh.');
                }
                $open->status = PaymentStatus::Failed;
                $open->save();
            }

            $session = $this->gateway->createCheckoutSession(new CheckoutRequest(
                bookingId: $locked->id,
                reference: $locked->reference,
                description: $locked->type->label().' on '.$locked->starts_at->toFormattedDayDateString(),
                amountCents: $locked->quote_amount_cents,
                customerEmail: $customer->email,
                successUrl: $this->returnUrl($locked, $platform, 'success'),
                cancelUrl: $this->returnUrl($locked, $platform, 'cancelled'),
                idempotencyKey: 'checkout-'.Str::uuid()->toString(),
            ));

            $payment = new Payment;
            $payment->booking_id = $locked->id;
            $payment->stripe_checkout_session_id = $session->id;
            $payment->amount_cents = $locked->quote_amount_cents;
            $payment->save();

            return $session;
        });
    }

    /**
     * A Checkout Session was paid. Safe to call more than once for the same session.
     *
     * If the booking can no longer take the payment (cancelled meanwhile, or the quote changed
     * after the customer opened Checkout), the money goes straight back.
     */
    public function completeCheckout(string $sessionId, ?string $paymentIntentId): void
    {
        DB::transaction(function () use ($sessionId, $paymentIntentId): void {
            $payment = Payment::query()->where('stripe_checkout_session_id', $sessionId)->lockForUpdate()->first();

            if ($payment === null) {
                Log::warning('Stripe completed a Checkout Session that AAML did not create.', ['session' => $sessionId]);

                return;
            }

            if (in_array($payment->status, [PaymentStatus::Paid, PaymentStatus::Refunded], true)) {
                return;
            }

            $payment->status = PaymentStatus::Paid;
            $payment->stripe_payment_intent_id = $paymentIntentId;
            $payment->paid_at = now();
            $payment->save();

            $booking = Booking::query()->lockForUpdate()->findOrFail($payment->booking_id);

            if ($booking->status === BookingStatus::Quoted && $booking->quote_amount_cents === $payment->amount_cents) {
                $this->bookings->confirmPayment($booking);

                return;
            }

            Log::warning('Refunding a payment the booking could not accept.', [
                'booking' => $booking->id,
                'status' => $booking->status->value,
                'payment' => $payment->id,
            ]);

            // A failure here rolls everything back, Stripe retries the webhook and the refund is tried again.
            $this->refundLocked($payment, null);
        });
    }

    /**
     * A Checkout Session expired unpaid.
     */
    public function expireCheckout(string $sessionId): void
    {
        Payment::query()
            ->where('stripe_checkout_session_id', $sessionId)
            ->where('status', PaymentStatus::Pending)
            ->update(['status' => PaymentStatus::Failed->value, 'updated_at' => now()]);
    }

    /**
     * Refunds a paid payment in full. The booking's status is not changed: cancel it separately.
     */
    public function refund(Payment $payment, ?User $admin): Payment
    {
        return DB::transaction(function () use ($payment, $admin): Payment {
            $locked = Payment::query()->lockForUpdate()->findOrFail($payment->id);

            if ($locked->status !== PaymentStatus::Paid) {
                throw InvalidBookingTransition::because('Only a paid payment can be refunded.');
            }

            $this->refundLocked($locked, $admin);
            $payment->setRawAttributes($locked->getAttributes(), sync: true);

            return $payment;
        });
    }

    /**
     * Stripe reports a refund, which may have been made in the Stripe dashboard.
     */
    public function recordRefund(string $paymentIntentId): void
    {
        Payment::query()
            ->where('stripe_payment_intent_id', $paymentIntentId)
            ->where('status', PaymentStatus::Paid)
            ->update(['status' => PaymentStatus::Refunded->value, 'refunded_at' => now(), 'updated_at' => now()]);
    }

    private function refundLocked(Payment $payment, ?User $admin): void
    {
        if ($payment->stripe_payment_intent_id === null) {
            throw InvalidBookingTransition::because('This payment has no Stripe payment to refund.');
        }

        $this->gateway->refund($payment->stripe_payment_intent_id, "refund-payment-{$payment->id}");

        $payment->status = PaymentStatus::Refunded;
        $payment->refunded_at = now();
        $payment->refunded_by = $admin?->id;
        $payment->save();
    }

    private function returnUrl(Booking $booking, string $platform, string $result): string
    {
        if ($platform === 'native') {
            // Stripe only redirects to http(s) URLs, so the app returns through the API, which
            // hands over to the app's own aaml:// link.
            return route('checkout.return', ['booking' => $booking->id, 'result' => $result]);
        }

        return rtrim((string) config('app.frontend_url'), '/')."/bookings/{$booking->id}?checkout={$result}";
    }
}

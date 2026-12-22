<?php

namespace App\Services\Payments;

use Stripe\StripeClient;

class StripePaymentGateway implements PaymentGateway
{
    public function __construct(private readonly StripeClient $stripe) {}

    public function createCheckoutSession(CheckoutRequest $request): CheckoutSession
    {
        $session = $this->stripe->checkout->sessions->create([
            'mode' => 'payment',
            'payment_method_types' => ['card'],
            'line_items' => [[
                'quantity' => 1,
                'price_data' => [
                    'currency' => 'usd',
                    'unit_amount' => $request->amountCents,
                    'product_data' => [
                        'name' => "AAML booking {$request->reference}",
                        'description' => $request->description,
                    ],
                ],
            ]],
            'customer_email' => $request->customerEmail,
            'client_reference_id' => (string) $request->bookingId,
            'metadata' => ['booking_id' => (string) $request->bookingId],
            'payment_intent_data' => [
                'description' => "AAML booking {$request->reference}",
                'metadata' => ['booking_id' => (string) $request->bookingId],
                // Stripe emails the receipt.
                'receipt_email' => $request->customerEmail,
            ],
            // Stripe's minimum. An unpaid session expires and the customer starts a new one.
            'expires_at' => now()->addMinutes(30)->getTimestamp(),
            'success_url' => $request->successUrl,
            'cancel_url' => $request->cancelUrl,
        ], ['idempotency_key' => $request->idempotencyKey]);

        return new CheckoutSession($session->id, (string) $session->url);
    }

    public function expireCheckoutSession(string $sessionId): void
    {
        $this->stripe->checkout->sessions->expire($sessionId);
    }

    public function refund(string $paymentIntentId, string $idempotencyKey): void
    {
        $this->stripe->refunds->create(
            ['payment_intent' => $paymentIntentId, 'reason' => 'requested_by_customer'],
            ['idempotency_key' => $idempotencyKey],
        );
    }
}

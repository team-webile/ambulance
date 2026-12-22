<?php

namespace App\Services\Payments;

/**
 * The card payment provider. StripePaymentGateway in real use, FakePaymentGateway in tests and
 * in local development without Stripe keys.
 */
interface PaymentGateway
{
    public function createCheckoutSession(CheckoutRequest $request): CheckoutSession;

    /**
     * Stops an open Checkout Session from being paid. Throws if it can no longer be expired
     * (for example because the customer has just paid it).
     */
    public function expireCheckoutSession(string $sessionId): void;

    /**
     * Refunds a payment in full.
     */
    public function refund(string $paymentIntentId, string $idempotencyKey): void;
}

<?php

namespace App\Services\Payments;

final readonly class CheckoutRequest
{
    public function __construct(
        public int $bookingId,
        public string $reference,
        public string $description,
        public int $amountCents,
        public string $customerEmail,
        public string $successUrl,
        public string $cancelUrl,
        /** The same key returns the same session, so a retried request can't create a second one. */
        public string $idempotencyKey,
    ) {}
}

<?php

namespace App\Services\Payments;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use RuntimeException;

/**
 * Stands in for Stripe in tests and in local development without keys. Its "checkout page"
 * is the simulated one in routes/web.php, which completes the payment the same way the
 * Stripe webhook does.
 */
class FakePaymentGateway implements PaymentGateway
{
    /** @var list<string> */
    public array $expired = [];

    /** @var list<string> */
    public array $refunded = [];

    public bool $failExpire = false;

    public bool $failRefund = false;

    public function createCheckoutSession(CheckoutRequest $request): CheckoutSession
    {
        $id = 'fake_cs_'.Str::lower(Str::random(24));

        Cache::put("fake-checkout:{$id}", [
            'booking_id' => $request->bookingId,
            'reference' => $request->reference,
            'amount_cents' => $request->amountCents,
            'success_url' => $request->successUrl,
            'cancel_url' => $request->cancelUrl,
        ], now()->addMinutes(30));

        return new CheckoutSession($id, route('fake-checkout.show', $id));
    }

    public function expireCheckoutSession(string $sessionId): void
    {
        if ($this->failExpire) {
            throw new RuntimeException('This Checkout Session is already complete.');
        }

        $this->expired[] = $sessionId;
        Cache::forget("fake-checkout:{$sessionId}");
    }

    public function refund(string $paymentIntentId, string $idempotencyKey): void
    {
        if ($this->failRefund) {
            throw new RuntimeException('Your card was declined.');
        }

        $this->refunded[] = $paymentIntentId;
    }

    /**
     * @return array{booking_id: int, reference: string, amount_cents: int, success_url: string, cancel_url: string}|null
     */
    public static function session(string $sessionId): ?array
    {
        $session = Cache::get("fake-checkout:{$sessionId}");

        return is_array($session) ? $session : null;
    }
}

<?php

namespace App\Http\Controllers\Webhooks;

use App\Http\Controllers\Controller;
use App\Services\Payments\PaymentWorkflow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;
use UnexpectedValueException;

/**
 * Stripe's events about Checkout Sessions and refunds. Anything else is acknowledged and ignored.
 * A 5xx answer makes Stripe retry, so handlers must be safe to run twice.
 */
class StripeWebhookController extends Controller
{
    public function __invoke(Request $request, PaymentWorkflow $payments): JsonResponse
    {
        $secret = config('services.stripe.webhook_secret');

        if (! is_string($secret) || $secret === '') {
            Log::error('A Stripe webhook arrived but STRIPE_WEBHOOK_SECRET is not set.');

            return response()->json(['message' => 'Webhook not configured.'], 503);
        }

        try {
            $event = Webhook::constructEvent($request->getContent(), (string) $request->header('Stripe-Signature'), $secret);
        } catch (SignatureVerificationException|UnexpectedValueException) {
            return response()->json(['message' => 'Invalid signature.'], 400);
        }

        /** @var array<string, mixed> $object */
        $object = $event->data->object->toArray();
        $id = is_string($object['id'] ?? null) ? $object['id'] : '';

        match ($event->type) {
            'checkout.session.completed' => ($object['payment_status'] ?? null) === 'paid'
                ? $payments->completeCheckout($id, $this->paymentIntentId($object))
                : null,
            'checkout.session.async_payment_succeeded' => $payments->completeCheckout($id, $this->paymentIntentId($object)),
            'checkout.session.expired', 'checkout.session.async_payment_failed' => $payments->expireCheckout($id),
            'charge.refunded' => ($object['refunded'] ?? false) === true && ($intent = $this->paymentIntentId($object)) !== null
                ? $payments->recordRefund($intent)
                : null,
            default => null,
        };

        return response()->json(['received' => true]);
    }

    /**
     * @param  array<string, mixed>  $object
     */
    private function paymentIntentId(array $object): ?string
    {
        $intent = $object['payment_intent'] ?? null;

        if (is_array($intent)) {
            $intent = $intent['id'] ?? null;
        }

        return is_string($intent) ? $intent : null;
    }
}

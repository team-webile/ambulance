<?php

namespace App\Models;

use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Written only by the payment workflow and the Stripe webhook, so nothing is mass assignable.
 */
class Payment extends Model
{
    protected $attributes = [
        'status' => 'pending',
        'currency' => 'usd',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => PaymentStatus::class,
            'amount_cents' => 'integer',
            'paid_at' => 'datetime',
            'refunded_at' => 'datetime',
        ];
    }

    /**
     * Link to the payment in the Stripe dashboard (test or live, from the secret key), or null before it is paid.
     */
    public function stripeDashboardUrl(): ?string
    {
        if ($this->stripe_payment_intent_id === null || ! str_starts_with($this->stripe_payment_intent_id, 'pi_')) {
            return null;
        }

        $mode = str_contains((string) config('services.stripe.secret'), '_live_') ? '' : 'test/';

        return "https://dashboard.stripe.com/{$mode}payments/{$this->stripe_payment_intent_id}";
    }

    /**
     * @return BelongsTo<Booking, $this>
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function refundedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'refunded_by');
    }
}

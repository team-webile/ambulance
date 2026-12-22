<?php

namespace App\Models;

use App\Casts\AsGeoPoint;
use App\Enums\BookingStatus;
use App\Enums\BookingType;
use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;

/**
 * Status, quote and cancellation fields are not mass assignable: they change only through the booking workflow.
 */
#[Fillable([
    'type',
    'pickup_address', 'pickup_location',
    'dropoff_address', 'dropoff_location', 'hospital_id',
    'starts_at', 'ends_at', 'ambulance_count',
    'patient_name', 'patient_phone', 'notes',
    'event_category_id', 'event_name', 'expected_attendees',
    'distance_m', 'duration_s',
])]
class Booking extends Model
{
    protected $attributes = [
        'status' => 'requested',
        'ambulance_count' => 1,
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'type' => BookingType::class,
            'status' => BookingStatus::class,
            'pickup_location' => AsGeoPoint::class,
            'dropoff_location' => AsGeoPoint::class,
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'ambulance_count' => 'integer',
            'patient_name' => 'encrypted',
            'patient_phone' => 'encrypted',
            'notes' => 'encrypted',
            'expected_attendees' => 'integer',
            'distance_m' => 'integer',
            'duration_s' => 'integer',
            'quote_amount_cents' => 'integer',
            'quoted_at' => 'datetime',
            'quote_expires_at' => 'datetime',
            'cancelled_at' => 'datetime',
        ];
    }

    /**
     * Human-friendly booking number, for example AAML-000123.
     *
     * @return Attribute<non-falsy-string, never>
     */
    protected function reference(): Attribute
    {
        return Attribute::get(fn (): string => sprintf('AAML-%06d', $this->id));
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    /**
     * A sent quote can no longer be paid once its expiry time has passed. AAML can send a new one.
     */
    public function quoteHasExpired(): bool
    {
        return $this->quote_expires_at !== null && $this->quote_expires_at->isPast();
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function quotedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'quoted_by');
    }

    /**
     * @return BelongsTo<Hospital, $this>
     */
    public function hospital(): BelongsTo
    {
        return $this->belongsTo(Hospital::class);
    }

    /**
     * @return BelongsTo<EventCategory, $this>
     */
    public function eventCategory(): BelongsTo
    {
        return $this->belongsTo(EventCategory::class);
    }

    /**
     * For attaching add-ons. To read them with their quantity, use selectedAddons.
     *
     * @return BelongsToMany<Addon, $this, BookingAddon>
     */
    public function addons(): BelongsToMany
    {
        return $this->belongsToMany(Addon::class, 'booking_addon')->using(BookingAddon::class)->withPivot('quantity');
    }

    /**
     * The add-ons chosen on this booking, each with its quantity.
     *
     * @return HasMany<BookingAddon, $this>
     */
    public function selectedAddons(): HasMany
    {
        return $this->hasMany(BookingAddon::class);
    }

    /**
     * @return HasMany<BookingAssignment, $this>
     */
    public function assignments(): HasMany
    {
        return $this->hasMany(BookingAssignment::class);
    }

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * The payment that was made for this booking (paid, or paid and later refunded), if any.
     * Pending and failed Checkout attempts are left out.
     *
     * @return HasOne<Payment, $this>
     */
    public function settledPayment(): HasOne
    {
        return $this->hasOne(Payment::class)->ofMany(
            ['id' => 'max'],
            fn ($query) => $query->whereIn('status', [PaymentStatus::Paid->value, PaymentStatus::Refunded->value]),
        );
    }

    /**
     * @return MorphMany<StatusHistory, $this>
     */
    public function history(): MorphMany
    {
        return $this->morphMany(StatusHistory::class, 'subject')->oldest('id');
    }
}

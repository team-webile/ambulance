<?php

use App\Enums\BookingType;
use App\Models\Booking;
use App\Models\User;
use App\Support\GeoPoint;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/**
 * A minimal valid booking for a customer.
 *
 * @param  array<string, mixed>  $attributes
 */
function makeBooking(User $customer, array $attributes = []): Booking
{
    return $customer->bookings()->create([
        'type' => BookingType::Personal,
        'pickup_address' => '1 Test Street',
        'pickup_location' => new GeoPoint(40.0, -74.0),
        'starts_at' => now()->addDay(),
        ...$attributes,
    ]);
}

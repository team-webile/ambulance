<?php

use App\Enums\BookingStatus;
use App\Models\Addon;
use App\Models\Booking;
use App\Models\EventCategory;
use App\Models\Hospital;
use App\Models\User;
use App\Services\BookingWorkflow;
use App\Support\GeoPoint;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    $this->customer = User::factory()->create();
    Sanctum::actingAs($this->customer);
});

function personalPayload(array $overrides = []): array
{
    return [
        'type' => 'personal',
        'pickup' => ['address' => '100 Main Street', 'lat' => 40.7128, 'lng' => -74.006],
        'dropoff' => ['address' => '200 Park Avenue', 'lat' => 40.7306, 'lng' => -73.9866],
        'starts_at' => now()->addDay()->toIso8601String(),
        'patient_name' => 'John Patient',
        'patient_phone' => '+15551112222',
        ...$overrides,
    ];
}

function eventPayload(array $overrides = []): array
{
    return [
        'type' => 'event',
        'pickup' => ['address' => 'City Stadium', 'lat' => 40.8296, 'lng' => -73.9262],
        'starts_at' => now()->addWeek()->toIso8601String(),
        'ends_at' => now()->addWeek()->addHours(6)->toIso8601String(),
        'ambulance_count' => 2,
        'event_category_id' => EventCategory::query()->create(['name' => 'Concert'])->id,
        'event_name' => 'Summer Concert',
        'expected_attendees' => 5000,
        ...$overrides,
    ];
}

it('creates a patient transport request with route and add-ons', function () {
    $oxygen = Addon::query()->create(['name' => 'Oxygen']);

    $response = $this->postJson('/api/v1/bookings', personalPayload([
        'addons' => [['id' => $oxygen->id]],
    ]))->assertCreated();

    $response->assertJsonPath('status', 'requested')
        ->assertJsonPath('status_label', 'Awaiting quote')
        ->assertJsonPath('ambulance_count', 1)
        ->assertJsonPath('patient.name', 'John Patient')
        ->assertJsonPath('addons.0.name', 'Oxygen')
        ->assertJsonPath('addons.0.quantity', 1)
        ->assertJsonPath('can_cancel', true)
        ->assertJsonPath('quote', null)
        ->assertJsonPath('history.0.status', 'requested');

    expect($response->json('reference'))->toStartWith('AAML-')
        ->and($response->json('distance_m'))->toBeGreaterThan(1000)
        ->and($response->json('duration_s'))->toBeGreaterThan(60);

    $booking = Booking::query()->sole();
    expect($booking->customer_id)->toBe($this->customer->id)
        ->and($booking->dropoff_location)->toEqual(new GeoPoint(40.7306, -73.9866));
});

it('uses the hospital as the destination', function () {
    $hospital = Hospital::query()->create(['name' => 'General', 'address' => '1 Health Way', 'location' => new GeoPoint(40.75, -73.99)]);

    $payload = personalPayload(['hospital_id' => $hospital->id]);
    unset($payload['dropoff']);

    $this->postJson('/api/v1/bookings', $payload)
        ->assertCreated()
        ->assertJsonPath('hospital.name', 'General')
        ->assertJsonPath('dropoff.address', 'General, 1 Health Way')
        ->assertJsonPath('dropoff.lat', 40.75);
});

it('creates an event cover request', function () {
    $this->postJson('/api/v1/bookings', eventPayload())
        ->assertCreated()
        ->assertJsonPath('type', 'event')
        ->assertJsonPath('ambulance_count', 2)
        ->assertJsonPath('event.name', 'Summer Concert')
        ->assertJsonPath('event.category.name', 'Concert')
        ->assertJsonPath('patient', null)
        ->assertJsonPath('dropoff', null);
});

it('ignores fields a customer must not set', function () {
    $this->postJson('/api/v1/bookings', personalPayload([
        'status' => 'confirmed',
        'quote_amount_cents' => 1,
        'customer_id' => User::factory()->create()->id,
        'ambulance_count' => 5,
    ]))->assertCreated();

    expect(Booking::query()->sole())
        ->status->toBe(BookingStatus::Requested)
        ->quote_amount_cents->toBeNull()
        ->customer_id->toBe($this->customer->id)
        ->ambulance_count->toBe(1);
});

it('validates booking requests', function (Closure $payload, array $errors) {
    $this->postJson('/api/v1/bookings', $payload())
        ->assertUnprocessable()
        ->assertJsonValidationErrors($errors);
})->with([
    'no destination' => [fn () => personalPayload(['dropoff' => null]), ['dropoff']],
    'address and hospital' => [fn () => personalPayload(['hospital_id' => Hospital::query()->create(['name' => 'H', 'address' => 'A', 'location' => new GeoPoint(1, 1)])->id]), ['dropoff']],
    'start in the past' => [fn () => personalPayload(['starts_at' => now()->subHour()->toIso8601String()]), ['starts_at']],
    'bad coordinates' => [fn () => personalPayload(['pickup' => ['address' => 'X', 'lat' => 120, 'lng' => 0]]), ['pickup.lat']],
    'end time on transport' => [fn () => personalPayload(['ends_at' => now()->addDays(2)->toIso8601String()]), ['ends_at']],
    'event without end or name' => [fn () => eventPayload(['ends_at' => null, 'event_name' => null]), ['ends_at', 'event_name']],
    'event ends before it starts' => [fn () => eventPayload(['ends_at' => now()->addDay()->toIso8601String()]), ['ends_at']],
    'event longer than 14 days' => [fn () => eventPayload(['ends_at' => now()->addWeeks(4)->toIso8601String()]), ['ends_at']],
    'too many ambulances' => [fn () => eventPayload(['ambulance_count' => 50]), ['ambulance_count']],
    'inactive add-on' => [fn () => personalPayload(['addons' => [['id' => Addon::query()->create(['name' => 'Old', 'is_active' => false])->id]]]), ['addons.0.id']],
]);

it('lists only the customer\'s own bookings, split into active and past', function () {
    $upcoming = makeBooking($this->customer);
    $done = makeBooking($this->customer);
    $done->status = BookingStatus::Completed;
    $done->save();
    makeBooking(User::factory()->create());

    $this->getJson('/api/v1/bookings')->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $upcoming->id);

    $this->getJson('/api/v1/bookings?scope=past')->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $done->id);
});

it('hides other customers\' bookings', function () {
    $other = makeBooking(User::factory()->create());

    $this->getJson("/api/v1/bookings/{$other->id}")->assertForbidden();
    $this->postJson("/api/v1/bookings/{$other->id}/cancel")->assertForbidden();
});

it('only lets customers create bookings', function () {
    Sanctum::actingAs(User::factory()->driver()->create());

    $this->postJson('/api/v1/bookings', personalPayload())->assertForbidden();
});

it('lets a customer cancel before paying, with a reason', function () {
    $booking = makeBooking($this->customer);

    $this->postJson("/api/v1/bookings/{$booking->id}/cancel", ['reason' => 'No longer needed'])
        ->assertOk()
        ->assertJsonPath('status', 'cancelled')
        ->assertJsonPath('cancel_reason', 'No longer needed')
        ->assertJsonPath('can_cancel', false);
});

it('refuses customer cancellation after payment', function () {
    $booking = makeBooking($this->customer);
    $booking->status = BookingStatus::Confirmed;
    $booking->save();

    $this->postJson("/api/v1/bookings/{$booking->id}/cancel")
        ->assertConflict()
        ->assertJsonPath('message', 'This booking is already paid. Please contact AAML to cancel it.');
});

it('shows the quote once an admin has sent one', function () {
    $booking = makeBooking($this->customer);
    app(BookingWorkflow::class)->quote($booking, User::factory()->admin()->create(), 45050, 'Two medics');

    $this->getJson("/api/v1/bookings/{$booking->id}")
        ->assertOk()
        ->assertJsonPath('status', 'quoted')
        ->assertJsonPath('quote.amount_cents', 45050)
        ->assertJsonPath('quote.currency', 'usd')
        ->assertJsonPath('quote.note', 'Two medics')
        ->assertJsonPath('history.0.status', 'quoted');
});

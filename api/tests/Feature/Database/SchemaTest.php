<?php

use App\Models\Hospital;
use App\Models\User;
use App\Support\GeoPoint;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

it('stores and reads PostGIS points', function () {
    $hospital = Hospital::query()->create([
        'name' => 'Test Hospital',
        'address' => '1 Test Street',
        'location' => new GeoPoint(40.7128, -74.006),
    ]);

    expect($hospital->location)->toEqual(new GeoPoint(40.7128, -74.006))
        ->and($hospital->fresh()->location)->toEqual(new GeoPoint(40.7128, -74.006));
});

it('finds the nearest hospital with a spatial query', function () {
    Hospital::query()->create(['name' => 'Far', 'address' => 'x', 'location' => new GeoPoint(41.5, -74.0)]);
    Hospital::query()->create(['name' => 'Near', 'address' => 'y', 'location' => new GeoPoint(40.71, -74.0)]);
    $here = new GeoPoint(40.7, -74.0);

    $nearest = Hospital::query()->orderByRaw("location <-> {$here->toSql()}")->first();

    expect($nearest->name)->toBe('Near');
});

it('enforces statuses and booking rules in the database', function (string $sql) {
    expect(fn () => DB::statement($sql))->toThrow(QueryException::class);
})->with([
    'unknown booking status' => fn () => "UPDATE bookings SET status = 'lost' WHERE id = ".makeBooking(User::factory()->create())->id,
    'zero ambulances' => fn () => 'UPDATE bookings SET ambulance_count = 0 WHERE id = '.makeBooking(User::factory()->create())->id,
    'ends before it starts' => fn () => "UPDATE bookings SET ends_at = starts_at - interval '1 hour' WHERE id = ".makeBooking(User::factory()->create())->id,
]);

it('encrypts patient details at rest', function () {
    $booking = makeBooking(User::factory()->create(), ['patient_name' => 'John Patient']);

    $raw = DB::table('bookings')->where('id', $booking->id)->value('patient_name');

    expect($raw)->not->toContain('John')
        ->and($booking->fresh()->patient_name)->toBe('John Patient');
});

it('formats booking references', function () {
    $booking = makeBooking(User::factory()->create());

    expect($booking->reference)->toBe('AAML-'.str_pad((string) $booking->id, 6, '0', STR_PAD_LEFT));
});

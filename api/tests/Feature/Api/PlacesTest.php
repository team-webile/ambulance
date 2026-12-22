<?php

use App\Models\User;
use App\Services\Maps\GoogleMapsService;
use App\Support\GeoPoint;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;

beforeEach(fn () => Sanctum::actingAs(User::factory()->create()));

it('searches addresses and returns the chosen one with coordinates', function () {
    $this->getJson('/api/v1/places/autocomplete?input=stadium')
        ->assertOk()
        ->assertJsonPath('data.0.place_id', 'fake-3')
        ->assertJsonPath('data.0.title', 'City Stadium');

    $this->getJson('/api/v1/places/fake-3')
        ->assertOk()
        ->assertJsonPath('address', 'City Stadium, 1 Stadium Way, Springfield')
        ->assertJsonPath('lat', 40.8296);

    $this->getJson('/api/v1/places/nope')->assertNotFound();
});

it('estimates a route', function () {
    $this->postJson('/api/v1/bookings/estimate', [
        'from' => ['lat' => 40.7128, 'lng' => -74.006],
        'to' => ['lat' => 40.7306, 'lng' => -73.9866],
    ])->assertOk()->assertJsonStructure(['distance_m', 'duration_s']);
});

it('needs a sign-in and a real search term', function () {
    $this->getJson('/api/v1/places/autocomplete?input=a')->assertJsonValidationErrors('input');
});

it('calls Google Places and Routes with the server key', function () {
    Http::fake([
        'places.googleapis.com/v1/places:autocomplete' => Http::response(['suggestions' => [[
            'placePrediction' => [
                'placeId' => 'abc',
                'text' => ['text' => '1 Main St, Town'],
                'structuredFormat' => ['mainText' => ['text' => '1 Main St'], 'secondaryText' => ['text' => 'Town']],
            ],
        ]]]),
        'places.googleapis.com/v1/places/abc*' => Http::response([
            'id' => 'abc', 'formattedAddress' => '1 Main St, Town', 'location' => ['latitude' => 10.5, 'longitude' => 20.25],
        ]),
        'routes.googleapis.com/*' => Http::response(['routes' => [['distanceMeters' => 5300, 'duration' => '720s']]]),
    ]);
    $maps = new GoogleMapsService('test-key', 'us');

    $suggestions = $maps->autocomplete('1 main', 'session-1', new GeoPoint(10, 20));
    $place = $maps->place('abc', 'session-1');
    $route = $maps->route(new GeoPoint(10, 20), new GeoPoint(10.1, 20.1));

    expect($suggestions[0]->toArray())->toBe(['place_id' => 'abc', 'title' => '1 Main St', 'subtitle' => 'Town'])
        ->and($place?->location)->toEqual(new GeoPoint(10.5, 20.25))
        ->and($route?->distanceMeters)->toBe(5300)
        ->and($route?->durationSeconds)->toBe(720);

    Http::assertSent(fn (Request $request) => $request->hasHeader('X-Goog-Api-Key', 'test-key')
        && str_contains($request->url(), 'places:autocomplete')
        && $request['includedRegionCodes'] === ['us']
        && $request['sessionToken'] === 'session-1');
});

it('treats Google failures as no result instead of an error', function () {
    Http::fake(['*' => Http::response('denied', 403)]);
    $maps = new GoogleMapsService('bad-key');

    expect($maps->autocomplete('x'))->toBe([])
        ->and($maps->place('abc'))->toBeNull()
        ->and($maps->route(new GeoPoint(1, 1), new GeoPoint(2, 2)))->toBeNull();
});

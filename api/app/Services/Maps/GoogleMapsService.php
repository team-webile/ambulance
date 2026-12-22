<?php

namespace App\Services\Maps;

use App\Support\GeoPoint;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Google Places API (New) for address search and the Routes API for driving distance.
 */
class GoogleMapsService implements MapsService
{
    public function __construct(
        private readonly string $apiKey,
        private readonly ?string $country = null,
    ) {}

    public function autocomplete(string $input, ?string $sessionToken = null, ?GeoPoint $near = null): array
    {
        $body = array_filter([
            'input' => $input,
            'sessionToken' => $sessionToken,
            'includedRegionCodes' => $this->country ? [$this->country] : null,
            'locationBias' => $near ? ['circle' => [
                'center' => ['latitude' => $near->lat, 'longitude' => $near->lng],
                'radius' => 50000.0,
            ]] : null,
        ]);

        $data = $this->call(fn () => $this->http()->post('https://places.googleapis.com/v1/places:autocomplete', $body));

        $suggestions = [];

        foreach ($data['suggestions'] ?? [] as $suggestion) {
            $prediction = $suggestion['placePrediction'] ?? null;

            if (! is_array($prediction) || ! isset($prediction['placeId'])) {
                continue;
            }

            $suggestions[] = new PlaceSuggestion(
                placeId: (string) $prediction['placeId'],
                title: (string) ($prediction['structuredFormat']['mainText']['text'] ?? $prediction['text']['text'] ?? ''),
                subtitle: $prediction['structuredFormat']['secondaryText']['text'] ?? null,
            );
        }

        return $suggestions;
    }

    public function place(string $placeId, ?string $sessionToken = null): ?Place
    {
        $data = $this->call(fn () => $this->http()
            ->withHeaders(['X-Goog-FieldMask' => 'id,formattedAddress,location'])
            ->get('https://places.googleapis.com/v1/places/'.rawurlencode($placeId), array_filter(['sessionToken' => $sessionToken])));

        if (! isset($data['formattedAddress'], $data['location']['latitude'], $data['location']['longitude'])) {
            return null;
        }

        return new Place(
            placeId: $placeId,
            address: (string) $data['formattedAddress'],
            location: new GeoPoint((float) $data['location']['latitude'], (float) $data['location']['longitude']),
        );
    }

    public function route(GeoPoint $from, GeoPoint $to): ?Route
    {
        $waypoint = fn (GeoPoint $point) => ['location' => ['latLng' => ['latitude' => $point->lat, 'longitude' => $point->lng]]];

        $data = $this->call(fn () => $this->http()
            ->withHeaders(['X-Goog-FieldMask' => 'routes.distanceMeters,routes.duration'])
            ->post('https://routes.googleapis.com/directions/v2:computeRoutes', [
                'origin' => $waypoint($from),
                'destination' => $waypoint($to),
                'travelMode' => 'DRIVE',
            ]));

        $route = $data['routes'][0] ?? null;

        if (! is_array($route) || ! isset($route['distanceMeters'], $route['duration'])) {
            return null;
        }

        // Duration comes back as a string such as "1234s".
        return new Route((int) $route['distanceMeters'], (int) rtrim((string) $route['duration'], 's'));
    }

    private function http(): PendingRequest
    {
        return Http::withHeaders(['X-Goog-Api-Key' => $this->apiKey])->acceptJson()->timeout(8);
    }

    /**
     * Maps problems must never break a booking, so failures are logged and treated as "no result".
     *
     * @param  callable(): Response  $request
     * @return array<string, mixed>
     */
    private function call(callable $request): array
    {
        try {
            $response = $request();
        } catch (ConnectionException $e) {
            Log::warning('Google Maps request failed', ['error' => $e->getMessage()]);

            return [];
        }

        if ($response->failed()) {
            Log::warning('Google Maps request failed', ['status' => $response->status(), 'body' => $response->body()]);

            return [];
        }

        $json = $response->json();

        return is_array($json) ? $json : [];
    }
}

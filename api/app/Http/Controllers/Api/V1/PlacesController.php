<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\EstimateRequest;
use App\Services\Maps\MapsService;
use App\Services\Maps\PlaceSuggestion;
use App\Support\GeoPoint;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Address search and route estimates, proxied so the Google key stays on the server.
 */
class PlacesController extends Controller
{
    public function __construct(private readonly MapsService $maps) {}

    public function autocomplete(Request $request): JsonResponse
    {
        $data = $request->validate([
            'input' => ['required', 'string', 'min:2', 'max:200'],
            'session' => ['nullable', 'string', 'max:100'],
            'lat' => ['nullable', 'required_with:lng', 'numeric', 'between:-90,90'],
            'lng' => ['nullable', 'required_with:lat', 'numeric', 'between:-180,180'],
        ]);

        $near = isset($data['lat'], $data['lng']) ? new GeoPoint((float) $data['lat'], (float) $data['lng']) : null;
        $suggestions = $this->maps->autocomplete($data['input'], $data['session'] ?? null, $near);

        return response()->json(['data' => array_map(fn (PlaceSuggestion $s) => $s->toArray(), $suggestions)]);
    }

    public function show(Request $request, string $placeId): JsonResponse
    {
        $data = $request->validate(['session' => ['nullable', 'string', 'max:100']]);

        $place = $this->maps->place($placeId, $data['session'] ?? null);

        if (! $place) {
            return response()->json(['message' => 'That address could not be found.'], 404);
        }

        return response()->json($place->toArray());
    }

    public function estimate(EstimateRequest $request): JsonResponse
    {
        $route = $this->maps->route(
            new GeoPoint((float) $request->input('from.lat'), (float) $request->input('from.lng')),
            new GeoPoint((float) $request->input('to.lat'), (float) $request->input('to.lng')),
        );

        return response()->json([
            'distance_m' => $route?->distanceMeters,
            'duration_s' => $route?->durationSeconds,
        ]);
    }
}

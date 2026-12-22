<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListItemResource;
use App\Models\Addon;
use App\Models\EventCategory;
use App\Models\Hospital;
use Illuminate\Http\JsonResponse;

/**
 * Lists the booking form needs. Only active items, in admin-defined order.
 * Lists are wrapped in {"data": [...]} like every other list in the API.
 */
class ReferenceDataController extends Controller
{
    public function addons(): JsonResponse
    {
        return response()->json(['data' => ListItemResource::collection(Addon::query()->listed()->get())]);
    }

    public function eventCategories(): JsonResponse
    {
        return response()->json(['data' => ListItemResource::collection(EventCategory::query()->listed()->get())]);
    }

    public function hospitals(): JsonResponse
    {
        return response()->json(['data' => ListItemResource::collection(Hospital::query()->active()->orderBy('name')->get())]);
    }
}

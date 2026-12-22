<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class NotificationController extends Controller
{
    /**
     * The user's in-app notifications, newest first, with the unread count in meta.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        return NotificationResource::collection($user->notifications()->paginate(20))
            ->additional(['meta' => ['unread_count' => $user->unreadNotifications()->count()]]);
    }

    /**
     * Marks the given notifications read, or all of them when no ids are sent.
     */
    public function read(Request $request): Response
    {
        $validated = $request->validate(['ids' => ['sometimes', 'array', 'max:100'], 'ids.*' => ['string', 'uuid']]);
        $query = $request->user()->unreadNotifications();

        if (isset($validated['ids'])) {
            $query->whereIn('id', $validated['ids']);
        }

        $query->update(['read_at' => now()]);

        return response()->noContent();
    }
}

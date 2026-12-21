<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreDeviceTokenRequest;
use App\Models\DeviceToken;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class DeviceTokenController extends Controller
{
    /**
     * Registers this device for push. A token moves to whoever signed in on the device last.
     */
    public function store(StoreDeviceTokenRequest $request): Response
    {
        DeviceToken::query()->updateOrCreate(
            ['expo_push_token' => $request->string('token')->toString()],
            [
                'user_id' => $request->user()->id,
                'platform' => $request->string('platform')->toString(),
                'last_used_at' => now(),
            ],
        );

        return response()->noContent();
    }

    public function destroy(Request $request, string $token): Response
    {
        $request->user()->deviceTokens()->where('expo_push_token', $token)->delete();

        return response()->noContent();
    }
}

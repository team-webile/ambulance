<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateMeRequest;
use App\Http\Requests\Api\V1\UpdatePasswordRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MeController extends Controller
{
    public function show(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    public function update(UpdateMeRequest $request): UserResource
    {
        $request->user()->update($request->validated());

        return new UserResource($request->user());
    }

    public function updatePassword(UpdatePasswordRequest $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $user->update(['password' => $request->string('password')->toString()]);

        // Keep this device signed in, sign out the others.
        $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();

        return response()->noContent();
    }

    /**
     * Account deletion (required by the app stores). Personal details are removed;
     * bookings stay for AAML's records, linked to an anonymous user.
     */
    public function destroy(Request $request): Response|JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        if ($user->role !== UserRole::Customer) {
            return response()->json(['message' => 'Crew and staff accounts are closed by an AAML admin.'], Response::HTTP_FORBIDDEN);
        }

        $hasOpenBooking = $user->bookings()->whereIn('status', [
            BookingStatus::Confirmed, BookingStatus::Assigned, BookingStatus::InProgress,
        ])->exists();

        if ($hasOpenBooking) {
            return response()->json([
                'message' => 'You have a paid booking in progress. Please contact AAML to close your account.',
            ], Response::HTTP_CONFLICT);
        }

        DB::transaction(function () use ($user): void {
            $user->tokens()->delete();
            $user->deviceTokens()->delete();
            $user->forceFill([
                'name' => 'Deleted user',
                'email' => "deleted-{$user->id}@deleted.invalid",
                'phone' => null,
                'password' => Str::random(64),
                'is_active' => false,
            ])->save();
            $user->delete();
        });

        return response()->noContent();
    }
}

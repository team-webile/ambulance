<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Customers sign themselves up. Drivers and admins are created by admins.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::query()->create($request->safe()->only(['name', 'email', 'phone', 'password']));

        return $this->tokenResponse($user, $request->string('device_name')->toString(), Response::HTTP_CREATED);
    }

    /**
     * App login for customers and drivers. Admins use the admin panel instead.
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::query()->where('email', $request->string('email')->toString())->first();

        if (! $user || ! Hash::check($request->string('password')->toString(), $user->password) || $user->role === UserRole::Admin) {
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        if ($request->filled('role') && $user->role->value !== $request->input('role')) {
            throw ValidationException::withMessages(['email' => $user->role === UserRole::Driver
                ? 'This is a crew account. Please use the AAML Crew app.'
                : 'This app is for AAML crews. Customers book in the AAML app.']);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages(['email' => 'This account has been disabled. Please contact AAML.']);
        }

        return $this->tokenResponse($user, $request->string('device_name')->toString());
    }

    public function logout(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    private function tokenResponse(User $user, string $deviceName, int $status = Response::HTTP_OK): JsonResponse
    {
        return response()->json([
            'token' => $user->createToken($deviceName, [$user->role->value])->plainTextToken,
            'user' => new UserResource($user),
        ], $status);
    }
}

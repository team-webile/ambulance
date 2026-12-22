<?php

use App\Http\Controllers\Api\V1\AppInfoController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BookingController;
use App\Http\Controllers\Api\V1\CheckoutController;
use App\Http\Controllers\Api\V1\DeviceTokenController;
use App\Http\Controllers\Api\V1\Driver\DutyController;
use App\Http\Controllers\Api\V1\Driver\JobController;
use App\Http\Controllers\Api\V1\Driver\LocationController;
use App\Http\Controllers\Api\V1\MeController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\PasswordResetController;
use App\Http\Controllers\Api\V1\PlacesController;
use App\Http\Controllers\Api\V1\ReferenceDataController;
use App\Http\Controllers\Api\V1\TrackingController;
use App\Http\Controllers\Webhooks\StripeWebhookController;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Support\Facades\Route;

/*
| Every route here is served under /api/v1 (see bootstrap/app.php).
*/

// Company details and legal text: public, so the sign-up screen can link to the terms.
Route::get('app-info', AppInfoController::class)->middleware('throttle:60,1');

Route::middleware('throttle:auth')->prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [PasswordResetController::class, 'sendLink']);
    Route::post('reset-password', [PasswordResetController::class, 'reset']);
});

Route::middleware(['auth:sanctum', EnsureUserIsActive::class])->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);

    Route::get('me', [MeController::class, 'show']);
    Route::patch('me', [MeController::class, 'update']);
    Route::put('me/password', [MeController::class, 'updatePassword']);
    Route::delete('me', [MeController::class, 'destroy']);

    Route::get('notifications', [NotificationController::class, 'index']);
    Route::post('notifications/read', [NotificationController::class, 'read']);

    Route::post('me/device-tokens', [DeviceTokenController::class, 'store']);
    Route::delete('me/device-tokens/{token}', [DeviceTokenController::class, 'destroy']);

    Route::get('addons', [ReferenceDataController::class, 'addons']);
    Route::get('event-categories', [ReferenceDataController::class, 'eventCategories']);
    Route::get('hospitals', [ReferenceDataController::class, 'hospitals']);

    Route::middleware('throttle:places')->group(function () {
        Route::get('places/autocomplete', [PlacesController::class, 'autocomplete']);
        Route::get('places/{placeId}', [PlacesController::class, 'show']);
        Route::post('bookings/estimate', [PlacesController::class, 'estimate']);
    });

    Route::get('bookings', [BookingController::class, 'index']);
    Route::post('bookings', [BookingController::class, 'store'])->middleware('throttle:bookings');
    Route::get('bookings/{booking}', [BookingController::class, 'show']);
    Route::get('bookings/{booking}/tracking', TrackingController::class)->middleware('throttle:tracking');
    Route::post('bookings/{booking}/cancel', [BookingController::class, 'cancel']);
    Route::post('bookings/{booking}/checkout', [CheckoutController::class, 'store'])->middleware('throttle:checkout');

    Route::prefix('driver')->group(function () {
        Route::post('duty', DutyController::class);
        Route::get('jobs', [JobController::class, 'index']);
        Route::get('jobs/{assignment}', [JobController::class, 'show']);
        Route::post('jobs/{assignment}/status', [JobController::class, 'updateStatus']);
        Route::post('locations', LocationController::class)->middleware('throttle:locations');
    });
});

// Signed by Stripe, checked in the controller. No user session or token.
Route::post('webhooks/stripe', StripeWebhookController::class);

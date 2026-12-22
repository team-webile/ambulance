<?php

use App\Http\Controllers\Web\CheckoutReturnController;
use App\Http\Controllers\Web\FakeCheckoutController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('checkout/return/{booking}', CheckoutReturnController::class)
    ->whereNumber('booking')
    ->name('checkout.return');

// Simulated Stripe Checkout for local development without keys. Never in production.
if (! app()->isProduction() && blank(config('services.stripe.secret'))) {
    Route::prefix('dev/checkout/{session}')->name('fake-checkout.')->group(function () {
        Route::get('/', [FakeCheckoutController::class, 'show'])->name('show');
        Route::post('pay', [FakeCheckoutController::class, 'pay'])->name('pay');
        Route::post('cancel', [FakeCheckoutController::class, 'cancel'])->name('cancel');
    });
}

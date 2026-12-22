<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\Payments\PaymentWorkflow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class CheckoutController extends Controller
{
    /**
     * Returns the Stripe Checkout URL for a quoted booking. The app opens it in a browser.
     */
    public function store(Request $request, Booking $booking, PaymentWorkflow $payments): JsonResponse
    {
        Gate::authorize('pay', $booking);

        $platform = $request->validate([
            'platform' => ['required', Rule::in(['web', 'native'])],
        ])['platform'];

        $session = $payments->startCheckout($booking, $request->user(), $platform);

        return response()->json(['url' => $session->url]);
    }
}

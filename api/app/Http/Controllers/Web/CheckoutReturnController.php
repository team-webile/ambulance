<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

/**
 * Stripe sends the customer here after Checkout in the mobile app. It hands over to the app's
 * own link (aaml://bookings/12?checkout=success), which closes the in-app browser.
 */
class CheckoutReturnController extends Controller
{
    public function __invoke(Request $request, int $booking): RedirectResponse
    {
        $result = $request->query('result') === 'success' ? 'success' : 'cancelled';
        $scheme = (string) config('app.mobile_scheme');

        return redirect()->away("{$scheme}://bookings/{$booking}?checkout={$result}");
    }
}

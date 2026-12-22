<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Services\Payments\FakePaymentGateway;
use App\Services\Payments\PaymentWorkflow;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use Illuminate\View\View;

/**
 * The simulated checkout page used when Stripe keys are not set. Only registered outside
 * production (see routes/web.php). "Pay" completes the payment the way the Stripe webhook does.
 */
class FakeCheckoutController extends Controller
{
    public function show(string $session): View
    {
        $data = FakePaymentGateway::session($session) ?? abort(404);

        return view('fake-checkout', ['session' => $session, 'checkout' => $data]);
    }

    public function pay(string $session, PaymentWorkflow $payments): RedirectResponse
    {
        $data = FakePaymentGateway::session($session) ?? abort(404);

        $payments->completeCheckout($session, 'fake_pi_'.Str::lower(Str::random(24)));
        Cache::forget("fake-checkout:{$session}");

        return redirect()->away($data['success_url']);
    }

    public function cancel(string $session): RedirectResponse
    {
        $data = FakePaymentGateway::session($session) ?? abort(404);

        return redirect()->away($data['cancel_url']);
    }
}

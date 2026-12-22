<?php

use App\Services\Payments\CheckoutRequest;
use App\Services\Payments\StripePaymentGateway;
use Stripe\ApiRequestor;
use Stripe\HttpClient\ClientInterface;
use Stripe\StripeClient;

/**
 * Records what the Stripe SDK would send and answers like Stripe.
 */
class RecordingStripeHttpClient implements ClientInterface
{
    /** @var list<array{method: string, url: string, headers: array<int, string>, params: array<string, mixed>}> */
    public array $requests = [];

    /** @param array<string, mixed> $response */
    public function __construct(private array $response) {}

    public function request($method, $absUrl, $headers, $params, $hasFile, $apiMode = 'v1', $maxNetworkRetries = null)
    {
        $this->requests[] = ['method' => $method, 'url' => $absUrl, 'headers' => $headers, 'params' => $params];

        return [json_encode($this->response), 200, []];
    }
}

afterEach(fn () => ApiRequestor::setHttpClient(null));

it('creates a USD Checkout Session for the quoted amount', function () {
    $http = new RecordingStripeHttpClient(['id' => 'cs_test_1', 'object' => 'checkout.session', 'url' => 'https://checkout.stripe.com/c/pay/cs_test_1']);
    ApiRequestor::setHttpClient($http);
    $gateway = new StripePaymentGateway(new StripeClient('sk_test_123'));

    $session = $gateway->createCheckoutSession(new CheckoutRequest(
        bookingId: 7,
        reference: 'AAML-000007',
        description: 'Patient transport on Tue, Dec 22, 2026',
        amountCents: 18500,
        customerEmail: 'jane@example.com',
        successUrl: 'https://app.example/bookings/7?checkout=success',
        cancelUrl: 'https://app.example/bookings/7?checkout=cancelled',
        idempotencyKey: 'checkout-abc',
    ));

    expect($session->id)->toBe('cs_test_1')
        ->and($session->url)->toBe('https://checkout.stripe.com/c/pay/cs_test_1');

    $request = $http->requests[0];
    $params = $request['params'];
    expect($request['method'])->toBe('post')
        ->and($request['url'])->toEndWith('/v1/checkout/sessions')
        ->and($request['headers'])->toContain('Idempotency-Key: checkout-abc')
        ->and($params['mode'])->toBe('payment')
        ->and($params['line_items'][0]['price_data']['currency'])->toBe('usd')
        ->and($params['line_items'][0]['price_data']['unit_amount'])->toBe(18500)
        ->and($params['metadata']['booking_id'])->toBe('7')
        ->and($params['customer_email'])->toBe('jane@example.com')
        ->and($params['success_url'])->toBe('https://app.example/bookings/7?checkout=success');
});

it('refunds the whole payment intent', function () {
    $http = new RecordingStripeHttpClient(['id' => 're_1', 'object' => 'refund']);
    ApiRequestor::setHttpClient($http);

    (new StripePaymentGateway(new StripeClient('sk_test_123')))->refund('pi_123', 'refund-payment-4');

    expect($http->requests[0]['url'])->toEndWith('/v1/refunds')
        ->and($http->requests[0]['params'])->toMatchArray(['payment_intent' => 'pi_123'])
        ->and($http->requests[0]['params'])->not->toHaveKey('amount')
        ->and($http->requests[0]['headers'])->toContain('Idempotency-Key: refund-payment-4');
});

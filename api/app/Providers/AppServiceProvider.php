<?php

namespace App\Providers;

use App\Services\Maps\FakeMapsService;
use App\Services\Maps\GoogleMapsService;
use App\Services\Maps\MapsService;
use App\Services\Payments\FakePaymentGateway;
use App\Services\Payments\PaymentGateway;
use App\Services\Payments\StripePaymentGateway;
use Filament\Support\Facades\FilamentTimezone;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Events\DiagnosingHealth;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use RuntimeException;
use Stripe\StripeClient;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(MapsService::class, function (): MapsService {
            $key = config('services.google_maps.key');

            if (is_string($key) && $key !== '') {
                $country = config('services.google_maps.country');

                return new GoogleMapsService($key, is_string($country) && $country !== '' ? $country : null);
            }

            if ($this->needsRealServices()) {
                throw new RuntimeException('GOOGLE_MAPS_API_KEY must be set in production and staging.');
            }

            return new FakeMapsService;
        });

        $this->app->singleton(PaymentGateway::class, function (): PaymentGateway {
            $secret = config('services.stripe.secret');

            if (is_string($secret) && $secret !== '') {
                // The SDK reuses one idempotency key across its own retries.
                return new StripePaymentGateway(new StripeClient(['api_key' => $secret, 'max_network_retries' => 2]));
            }

            if ($this->needsRealServices()) {
                throw new RuntimeException('STRIPE_SECRET must be set in production and staging.');
            }

            return new FakePaymentGateway;
        });
    }

    public function boot(): void
    {
        // The admin panel shows times in the business's own time zone.
        FilamentTimezone::set(fn (): string => (string) config('app.admin_timezone'));

        // Catch lazy loading and silently dropped attributes during development and tests.
        Model::shouldBeStrict(! $this->app->isProduction());

        // Servers sit behind TLS; generated links (emails, Stripe return URLs) must use https.
        URL::forceHttps($this->needsRealServices());

        // GET /up also checks the database and Redis, so uptime monitors catch a broken connection.
        Event::listen(DiagnosingHealth::class, function (): void {
            DB::select('select 1');
            Cache::store()->get('aaml:health');
        });

        JsonResource::withoutWrapping();

        Password::defaults(fn () => Password::min(8)->letters()->numbers());

        RateLimiter::for('auth', fn (Request $request) => [
            Limit::perMinute(10)->by($request->ip()),
            Limit::perMinute(5)->by(strtolower((string) $request->input('email')).'|'.$request->ip()),
        ]);

        // Address search costs money per call, so keep it to what a person typing would need.
        RateLimiter::for('places', fn (Request $request) => Limit::perMinute(60)->by((string) $request->user()?->id));
        RateLimiter::for('bookings', fn (Request $request) => Limit::perHour(20)->by((string) $request->user()?->id));
        // Each checkout call creates a Stripe session.
        RateLimiter::for('checkout', fn (Request $request) => Limit::perMinute(10)->by((string) $request->user()?->id));

        // Phones send a batch every few seconds on a job; this leaves room for catching up after a signal loss.
        RateLimiter::for('locations', fn (Request $request) => Limit::perMinute(60)->by((string) $request->user()?->id));
        // The fallback poll for live tracking, used when the live connection drops.
        RateLimiter::for('tracking', fn (Request $request) => Limit::perMinute(30)->by((string) $request->user()?->id));

        // Password reset links open the customer app, not this API.
        ResetPassword::createUrlUsing(fn ($user, string $token) => rtrim((string) config('app.frontend_url'), '/')
            .'/reset-password?'.http_build_query(['token' => $token, 'email' => $user->getEmailForPasswordReset()]));
    }

    /**
     * Staging is used for client certification, so it runs against real (test-mode) services like production.
     */
    private function needsRealServices(): bool
    {
        return $this->app->environment('production', 'staging');
    }
}

<?php

namespace App\Providers;

use App\Services\Maps\FakeMapsService;
use App\Services\Maps\GoogleMapsService;
use App\Services\Maps\MapsService;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use RuntimeException;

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

            if ($this->app->isProduction()) {
                throw new RuntimeException('GOOGLE_MAPS_API_KEY must be set in production.');
            }

            return new FakeMapsService;
        });
    }

    public function boot(): void
    {
        // Catch lazy loading and silently dropped attributes during development and tests.
        Model::shouldBeStrict(! $this->app->isProduction());

        JsonResource::withoutWrapping();

        Password::defaults(fn () => Password::min(8)->letters()->numbers());

        RateLimiter::for('auth', fn (Request $request) => [
            Limit::perMinute(10)->by($request->ip()),
            Limit::perMinute(5)->by(strtolower((string) $request->input('email')).'|'.$request->ip()),
        ]);

        // Address search costs money per call, so keep it to what a person typing would need.
        RateLimiter::for('places', fn (Request $request) => Limit::perMinute(60)->by((string) $request->user()?->id));
        RateLimiter::for('bookings', fn (Request $request) => Limit::perHour(20)->by((string) $request->user()?->id));

        // Password reset links open the customer app, not this API.
        ResetPassword::createUrlUsing(fn ($user, string $token) => rtrim((string) config('app.frontend_url'), '/')
            .'/reset-password?'.http_build_query(['token' => $token, 'email' => $user->getEmailForPasswordReset()]));
    }
}

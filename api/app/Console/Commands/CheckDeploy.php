<?php

namespace App\Console\Commands;

use App\Support\AppSettings;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Checks a staging or production server's configuration. Run it after each deploy:
 * it exits with 1 when something must be fixed before the server takes real traffic.
 */
#[Signature('aaml:check-deploy')]
#[Description('Check that this server is configured safely for staging or production')]
class CheckDeploy extends Command
{
    /** @var list<array{string, string, string}> */
    private array $rows = [];

    public function handle(): int
    {
        $live = $this->laravel->isProduction();
        $stripeSecret = (string) config('services.stripe.secret');

        $this->check(! config('app.debug'), 'APP_DEBUG is off', 'APP_DEBUG must be false: debug pages show secrets.');
        $this->check(filled(config('app.key')), 'APP_KEY is set', 'Run php artisan key:generate.');
        $this->check(str_starts_with((string) config('app.url'), 'https://'), 'APP_URL uses https', 'APP_URL must start with https://.');
        $this->check(str_starts_with((string) config('app.frontend_url'), 'https://'), 'FRONTEND_URL uses https', 'FRONTEND_URL must be the customer web app\'s https address.');
        $this->check(config('session.secure') === true, 'Admin session cookie is https-only', 'Set SESSION_SECURE_COOKIE=true.');
        $this->check(config('queue.default') !== 'sync', 'Queue runs in the background', 'QUEUE_CONNECTION must not be sync: emails, push and live updates are queued.');
        $this->check(config('broadcasting.default') === 'reverb', 'Live tracking uses Reverb', 'Set BROADCAST_CONNECTION=reverb.');
        $this->check(
            ! in_array(config('broadcasting.connections.reverb.key'), [null, '', 'aaml-local-key'], true)
                && ! in_array(config('broadcasting.connections.reverb.secret'), [null, '', 'aaml-local-secret'], true),
            'Reverb has its own keys',
            'Generate new REVERB_APP_KEY and REVERB_APP_SECRET values for this server.',
        );
        $this->check(! in_array(config('mail.default'), ['log', 'array'], true), 'Email is delivered', 'Set MAIL_MAILER to a real mail service.');
        $this->check(! str_ends_with((string) config('mail.from.address'), '@example.com'), 'Email has a real sender', 'Set MAIL_FROM_ADDRESS.');
        $this->check(filled(config('services.google_maps.key')), 'Google Maps key is set', 'Set GOOGLE_MAPS_API_KEY.');
        $this->check(filled($stripeSecret), 'Stripe secret key is set', 'Set STRIPE_SECRET.');
        $this->check(filled(config('services.stripe.webhook_secret')), 'Stripe webhook secret is set', 'Set STRIPE_WEBHOOK_SECRET: without it no payment confirms a booking.');

        if (filled($stripeSecret)) {
            $isLiveKey = str_contains($stripeSecret, '_live_');
            $this->check(
                $live === $isLiveKey,
                $live ? 'Stripe is in live mode' : 'Stripe is in test mode',
                $live ? 'Production needs a live Stripe key (sk_live_...).' : 'Staging must use a Stripe test key (sk_test_...), so nobody is charged.',
            );
        }

        $this->check(config('app.admin_timezone') !== 'UTC', 'Admin time zone is set', 'Set ADMIN_TIMEZONE to the business\'s time zone (for example America/New_York).', warnOnly: true);
        $this->check(config('cors.allowed_origins') !== ['*'], 'Browser access is limited to the web app', 'Set CORS_ALLOWED_ORIGINS to the customer web app\'s address.', warnOnly: true);
        $this->check(filled(config('services.expo.access_token')), 'Expo push access token is set', 'Optional: set EXPO_ACCESS_TOKEN if enhanced push security is on in Expo.', warnOnly: true);

        try {
            DB::select('select postgis_version()');
            $this->check(true, 'Database and PostGIS reachable', '');
            $settings = AppSettings::all();
            $this->check(filled($settings['contact_email']), 'Contact email is set', 'Fill in the contact email on the admin Settings page.', warnOnly: true);
            $this->check(filled($settings['terms_text']) && filled($settings['privacy_text']), 'Terms and privacy text are set', 'Add the terms and privacy text on the admin Settings page (required for the app stores).', warnOnly: true);
        } catch (Throwable $e) {
            $this->check(false, 'Database and PostGIS reachable', 'Database error: '.$e->getMessage());
        }

        $this->table(['', 'Check', 'Fix'], $this->rows);

        $failed = count(array_filter($this->rows, fn (array $row) => $row[0] === 'FAIL'));
        if ($failed > 0) {
            $this->error("{$failed} problem(s) must be fixed before this server takes real traffic.");

            return self::FAILURE;
        }

        $this->info('Ready.');

        return self::SUCCESS;
    }

    private function check(bool $passed, string $label, string $fix, bool $warnOnly = false): void
    {
        $this->rows[] = [$passed ? 'ok' : ($warnOnly ? 'warn' : 'FAIL'), $label, $passed ? '' : $fix];
    }
}

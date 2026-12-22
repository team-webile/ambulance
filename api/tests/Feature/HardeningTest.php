<?php

use App\Support\AppSettings;

it('sends security headers', function () {
    $this->getJson('/api/v1/app-info')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeaderMissing('Strict-Transport-Security');
});

it('adds HSTS over https', function () {
    $this->get('https://localhost/up')->assertOk()->assertHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
});

it('checks the database in the health check', function () {
    $this->get('/up')->assertOk();
});

it('fails the deploy check on an unsafe server', function () {
    config(['app.debug' => true]);

    $this->artisan('aaml:check-deploy')
        ->expectsOutputToContain('APP_DEBUG must be false')
        ->assertFailed();
});

it('passes the deploy check on a configured staging server', function () {
    config([
        'app.debug' => false,
        'app.url' => 'https://api.staging.aaml.test',
        'app.frontend_url' => 'https://app.staging.aaml.test',
        'app.admin_timezone' => 'America/New_York',
        'session.secure' => true,
        'queue.default' => 'redis',
        'broadcasting.default' => 'reverb',
        'broadcasting.connections.reverb.key' => 'staging-key',
        'broadcasting.connections.reverb.secret' => 'staging-secret',
        'mail.default' => 'smtp',
        'mail.from.address' => 'bookings@aaml.test',
        'services.google_maps.key' => 'maps-key',
        'services.stripe.secret' => 'sk_test_123',
        'services.stripe.webhook_secret' => 'whsec_123',
        'cors.allowed_origins' => ['https://app.staging.aaml.test'],
        'services.expo.access_token' => 'expo-token',
    ]);
    AppSettings::save(['contact_email' => 'help@aaml.test', 'terms_text' => 'Terms', 'privacy_text' => 'Privacy']);

    $this->artisan('aaml:check-deploy')->expectsOutputToContain('Ready.')->assertSuccessful();
});

it('refuses a test Stripe key in production', function () {
    app()->detectEnvironment(fn () => 'production');
    config(['services.stripe.secret' => 'sk_test_123']);

    $this->artisan('aaml:check-deploy')
        ->expectsOutputToContain('Production needs a live Stripe key')
        ->assertFailed();
});

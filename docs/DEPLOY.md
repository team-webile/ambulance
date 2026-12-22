# Deploying AAML

How to run staging and production, and how to build the apps for TestFlight and Google Play. Hosting is still open (PLAN.md §16), so this covers what any host needs. On Laravel Forge, each process below is a daemon; on Laravel Cloud, the queue worker, scheduler and Reverb are toggles on the environment.

Staging is for client sign-off: real services in test mode (Stripe test keys, a real Google Maps key, real email). Production is the same setup with live keys.

## 1. Server

**Needs:** PHP 8.4+ with `pdo_pgsql`, `redis`, `bcmath`, `intl`, PostgreSQL 17 with PostGIS, Redis, and HTTPS in front of the app and Reverb.

**Processes:**

| Process | Command | Notes |
|---|---|---|
| Web | PHP-FPM serving `api/public` | API at `/api/v1`, admin at `/admin` |
| Queue worker | `php artisan queue:work redis --tries=3 --max-time=3600` | Emails, push and live updates. Restart on deploy |
| Scheduler | `php artisan schedule:run` every minute | GPS pruning, failed job and reset token cleanup |
| Reverb | `php artisan reverb:start --host=0.0.0.0 --port=8080` | Live tracking WebSockets. Proxy `wss://` to it. Restart on deploy |

**Deploy steps:**

```bash
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize
php artisan filament:optimize
php artisan queue:restart
php artisan reverb:restart
php artisan aaml:check-deploy
```

The first time, run `php artisan db:seed --class=ReferenceDataSeeder --force` (add-ons, event categories, default settings), then `php artisan aaml:create-admin`. Don't run the full `db:seed` on a server: it creates the demo accounts.

**`aaml:check-deploy`** lists everything that is unsafe or missing (debug on, http URLs, local Reverb keys, a test Stripe key in production, and so on) and exits with 1 when something must be fixed. Warnings (time zone, CORS, contact details, legal text) don't fail it but should be cleared before sign-off.

## 2. Environment

Start from `api/.env.example`. Values that differ on a server:

| Variable | Value |
|---|---|
| `APP_ENV` | `staging` or `production` |
| `APP_DEBUG` | `false` |
| `APP_URL` | `https://api.<domain>` |
| `FRONTEND_URL` | Customer web app, `https://app.<domain>` (Stripe and password reset links go there) |
| `ADMIN_TIMEZONE` | The business's time zone, for example `America/New_York` |
| `SESSION_SECURE_COOKIE` | `true` |
| `CORS_ALLOWED_ORIGINS` | The customer web app's origin |
| `TRUSTED_PROXIES` | The load balancer's IPs, or `*` when the host requires it |
| `DB_*`, `REDIS_*` | The managed database and Redis |
| `MAIL_*` | A transactional email service. `MAIL_FROM_ADDRESS` on a verified domain |
| `GOOGLE_MAPS_API_KEY` | Server key: Places API (New) and Routes API |
| `GOOGLE_MAPS_BROWSER_KEY` | Maps JavaScript API, restricted to the admin domain |
| `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET` | Test keys on staging, live keys on production |
| `REVERB_APP_ID`, `REVERB_APP_KEY`, `REVERB_APP_SECRET` | New random values per server |
| `REVERB_HOST`, `REVERB_PORT`, `REVERB_SCHEME` | The public WebSocket address, for example `ws.<domain>`, `443`, `https` |
| `EXPO_ACCESS_TOKEN` | Optional, when enhanced push security is on in Expo |
| `LOG_STACK` | `daily`, or the host's log service |

The app refuses to boot on staging or production without the Google Maps and Stripe keys.

**Stripe webhook:** add an endpoint at `https://api.<domain>/api/v1/webhooks/stripe` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` and `charge.refunded`, then copy its signing secret into `STRIPE_WEBHOOK_SECRET`.

**Backups:** daily database backups kept for at least 30 days, and a restore tested once before launch. Patient fields are encrypted with `APP_KEY`: keep a copy of the key somewhere safe, or the backups can't be read.

**Monitoring:** point an uptime check at `/up`, which also checks the database and Redis.

## 3. Admin setup after the first deploy

On the admin **Settings** page: company name, contact email and phone, how long quotes stay valid, terms of service and privacy policy. The apps show the contact details and legal text from there, and the app stores require the privacy policy.

## 4. App builds (EAS)

Each app has an `eas.json` with two profiles:

- **preview:** internal builds for the client's testers (staging API).
- **production:** store builds (TestFlight and the Play internal track first), with the build number raised on each build.

**One-time setup, in the client's Expo account:**

1. `cd apps/customer && eas init`, then the same in `apps/driver`. This writes each app's project id into `app.json`, which push notifications need.
2. Confirm the bundle ids before the first build: `com.aaml.app` (customer) and `com.aaml.crew` (driver) are placeholders in `app.json`, and they can't change once an app is in the stores.
3. Set environment variables on expo.dev for the `preview` and `production` environments:

| Variable | Apps |
|---|---|
| `EXPO_PUBLIC_API_URL` | both, for example `https://api.<domain>/api/v1` |
| `EXPO_PUBLIC_REVERB_KEY`, `EXPO_PUBLIC_REVERB_HOST`, `EXPO_PUBLIC_REVERB_PORT`, `EXPO_PUBLIC_REVERB_SCHEME` | customer |
| `GOOGLE_MAPS_ANDROID_KEY` | customer (Maps SDK for Android, restricted to the app's package) |

4. Upload push credentials: an APNs key for iOS (`eas credentials`) and the FCM V1 service account for Android.

**Build and submit:**

```bash
eas build --profile preview --platform all        # internal testers
eas build --profile production --platform all
eas submit --platform ios                         # TestFlight
eas submit --platform android                     # Play internal testing track
```

**Store review notes:**

- **Driver app, Android:** Google Play reviews background location. The listing needs the location permission declaration and a short video showing the explainer screen and why tracking runs while on duty.
- **Driver app, iOS:** App Review needs a demo driver account. Explain that location is shared only while on duty.
- **Both:** the privacy policy URL, App Privacy (iOS) and Data safety (Android) answers: name, email, phone, precise location (driver app), and patient details entered by the customer.
- **Customer app:** account deletion is in the app (Account, Delete my account), which both stores require.

**Web build of the customer app:** `cd apps/customer && npx expo export --platform web`, then serve `dist/` from `app.<domain>` with a fallback to `index.html`.

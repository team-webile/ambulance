# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

The repo is mid-rebuild. The plan and every locked decision are in `docs/PLAN.md`; read it before starting feature work and update it when a decision changes.

- **New system (active):** `api/`, `packages/shared/`, `apps/customer/` (Expo) and `apps/driver/` (Expo, "AAML Crew").
- **Legacy system (reference only, do not extend):** `backend/`, `ambulance-booking-main/`, `ambulance-driver-main/`. They stay until the new system goes live, then they are deleted.

## Commands

Local services (Postgres 17 + PostGIS on port 54320, Redis on 63790, Mailpit on 1025/8025):
```bash
docker compose up -d
```
Postgres is built from `docker/postgres/Dockerfile` (official image + PostGIS) because the `postgis/postgis` image has no ARM build. Init scripts are copied into the image, not bind-mounted: Docker Desktop can't mount folders under `~/Downloads`.

### api/ (Laravel 13, PHP 8.4+)
```bash
composer install && cp .env.example .env && php artisan key:generate   # .env.example already points at the docker services
php artisan migrate --seed          # demo accounts: admin@ / driver@ / driver2@ / customer@aaml.test, password "password"
php artisan serve                   # API at /api/v1, admin panel at /admin
composer test                       # Pest, against the aaml_test Postgres database
./vendor/bin/pest --filter "registers a customer"   # single test
composer analyse                    # Larastan, level 6
composer lint                       # Pint (use `composer lint -- --test` to check only)
php artisan aaml:create-admin       # create an admin on a real server
php artisan aaml:check-deploy       # staging/production config check, exits 1 if unsafe (see docs/DEPLOY.md)
php artisan reverb:start            # live tracking WebSockets on :8080
php artisan queue:work              # broadcasts are queued: run a worker for live updates
```
Without `STRIPE_SECRET`, paying opens a simulated checkout page served by the API. To test real Stripe locally, set test keys and forward webhooks with the Stripe CLI: `stripe listen --forward-to localhost:8000/api/v1/webhooks/stripe` (it prints the `STRIPE_WEBHOOK_SECRET` to use).
Tests need the docker Postgres running: PostGIS doesn't exist in SQLite.

### JS workspaces (packages/shared, apps/customer, apps/driver)
```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test   # from the repo root, runs every workspace
cd apps/customer && cp .env.example .env   # EXPO_PUBLIC_API_URL points at the local API
npx expo start --web                       # customer app in the browser on :8081 (i/a for simulators)
cd apps/driver && cp .env.example .env && npx expo start --web --port 8082   # driver app, same setup
npx expo install <package>                 # add native packages this way so versions match the SDK
```
Don't start Metro with `CI=1`: it turns off file watching and serves a stale bundle.

CI (`.github/workflows/ci.yml`) runs Pint, Larastan and Pest for `api/`, and typecheck, lint and Vitest for the JS workspaces.

## Architecture (new system)

- **Admin theme:** light only. Colours and font are set in `AdminPanelProvider`; layout and finer styling are plain CSS on Filament's `fi-*` classes in `api/public/css/admin-theme.css` (no Vite build). Check changes in a browser: Filament marks grey buttons by having no `fi-color-*` class.
- **API** is served under `/api/v1` (`apiPrefix` in `api/bootstrap/app.php`). Auth is Sanctum bearer tokens. Only customers and drivers can log in through the API. Admins use the Filament panel at `/admin` (`User::canAccessPanel`). Disabled users are cut off by `EnsureUserIsActive`, even with a valid token.
- **Mass assignment is a security boundary.** `User::$role`, booking status/quote/cancel fields and every `Payment` field are deliberately not fillable: set them explicitly in the workflow code, never from request input.
- **Locations** are PostGIS `geography(Point, 4326)` columns, cast to `App\Support\GeoPoint` by `App\Casts\AsGeoPoint`. Writes go through `GeoPointExpression`, which implements the query expression contract and builds SQL from floats only. Use `GeoPoint::toSql()` in raw spatial queries (for example `orderByRaw("location <-> {$point->toSql()}")`); never interpolate request strings.
- **Statuses** are backed enums in `app/Enums`. Migrations use `$table->enum(..., Enum::values())`, which Postgres enforces with check constraints. The booking lifecycle and assignment lifecycle are defined in `docs/PLAN.md` §5; every change is logged in `status_history`.
- **Patient fields** on bookings (`patient_name`, `patient_phone`, `notes`) use encrypted casts, so their columns are `text`.
- **Time:** every timestamp is `timestamptz` in UTC (`'timezone' => 'UTC'` in the pgsql connection). The admin panel displays times in `ADMIN_TIMEZONE`; the apps use the device's time zone.
- `Model::shouldBeStrict()` is on outside production: lazy loading and unknown attributes throw. Filament view pages eager-load what they show (see `ViewBooking::RELATIONS`); test them with more than one related row, since lazy loading of a single model doesn't throw.
- Larastan needs `parseModelCastsMethod: true` (set in `phpstan.neon`) to see enum and custom casts declared in `casts()` methods.
- **Booking status changes** go through `App\Services\BookingWorkflow` only. It locks the row, checks `BookingStatus::canMoveTo()`, and writes `status_history`. A disallowed move throws `InvalidBookingTransition` (rendered as 409).
- **Dispatch:** `App\Services\DispatchWorkflow` is the only place that changes an assignment (a crew: one ambulance and one driver on a booking). Admins assign and remove crews; drivers move their job one step at a time (`AssignmentStatus::next()`, events skip `transporting`), and repeating the current status is a no-op. It moves the booking through `BookingWorkflow` (assigned when every ambulance has a crew, in progress when the first crew sets off, completed when the last one finishes) and sets the ambulance on or off a job. Locks are taken booking first, then assignment, then ambulance. Cancelling a booking cancels its open crews.
- **Live tracking:** drivers send GPS batches to `/driver/locations`; `App\Services\Tracking\LocationRecorder` stores them and `CrewTracker` builds the per-crew view (position only while the crew is on the job, ETA cached for a minute). Updates go out on Reverb's `private-booking.{id}` channel (`routes/channels.php`, authorised at `/api/v1/broadcasting/auth` with the API token). The customer app uses pusher-js directly (no Echo) and polls `/bookings/{id}/tracking` while disconnected. The admin maps (`HasLiveMap` widgets, script in `public/js/admin-live-map.js`) poll every 10 seconds. Channel-auth tests must re-register channels after switching the broadcaster (see `LiveTrackingTest`).
- **Payments:** `App\Services\Payments\PaymentWorkflow` owns Stripe Checkout, the webhook handling and refunds, behind the `PaymentGateway` interface (`FakePaymentGateway` in tests and keyless local dev; `fakePayments()` in tests swaps one in). Only the webhook confirms a booking. Webhook handlers must be safe to run twice, and a 5xx makes Stripe retry.
- **Notifications:** `BookingWorkflow` fires `BookingStatusChanged` (after commit) and `SendBookingNotifications` picks the notification for each audience; `DispatchWorkflow` notifies drivers itself. Notifications extend `App\Notifications\AppNotification` (queued, `afterCommit()`), and go out on `database`, `mail` and `ExpoPushChannel` (`App\Services\Push\ExpoPushClient`, which drops dead tokens). The `notifications.data` column is `jsonb` because Filament's admin bell queries it with JSON operators. Admin alerts are Filament database notifications. In the apps, `src/lib/push.ts` registers the Expo token (`push.web.ts` is a no-op) and needs an EAS `projectId` from `eas init`; without it registration is skipped. The in-app list is `src/lib/notifications.ts` plus `NotificationBell`. Tests use `Notification::fake()`, or `Http::fake()` for the Expo endpoint.
- **Settings:** admin-editable values (company name, contact details, quote expiry hours, terms and privacy text) live in the `settings` table. Read and write them through `App\Support\AppSettings` (typed, cached until the next save), edited on the Filament `Settings` page and served publicly at `/app-info`. A quote gets `quote_expires_at` when it is sent; `Booking::quoteHasExpired()` blocks checkout and the admin sends a new quote.
- **Server hardening:** `SecurityHeaders` middleware on every response; `URL::forceHttps` and real-service checks apply to both `production` and `staging` (`AppServiceProvider::needsRealServices`). Proxies come from `config/trustedproxy.php`, CORS origins from `CORS_ALLOWED_ORIGINS`. `/up` also checks the database and Redis. Deployment and app release steps are in `docs/DEPLOY.md`; the launch runbook is `docs/LAUNCH.md` and store listing drafts are in `docs/STORE_LISTINGS.md`.
- **Maps:** the apps never hold a Google key. They call `/places/*` and `/bookings/estimate`, which go through the `MapsService` interface. Without `GOOGLE_MAPS_API_KEY`, `FakeMapsService` returns fixed sample places (production refuses to boot without a key).
- **Response shapes:** `JsonResource::withoutWrapping()` is on, so single objects are bare. Lists are always wrapped in `data` (paginated lists also carry `meta` and `links`).
- **`packages/shared`** holds the typed API client (`createApiClient`), response types and zod form schemas that both Expo apps use. When an API endpoint or resource changes, update it here too. `bookingRequestSchema` mirrors `StoreBookingRequest`; it is a discriminated union on `type` so errors keep their field paths.
- **Login per app:** each app sends `role` (`customer` or `driver`) with `/auth/login`, so an account can only sign in to its own app.
- **Customer app** (`apps/customer`, Expo Router, routes in `src/app`): `Stack.Protected` in the root layout switches between the `(auth)` and `(app)` groups based on `useAuth()`. Only a 401 signs a user out: if the stored token can't be checked (no signal, server error), `unreachable` routes to `offline` with a retry, in both apps. `legal/[doc]` (terms, privacy) sits outside the groups so sign-up can link to it. Server data goes through TanStack Query, forms through react-hook-form. Platform-specific files use the `.web.tsx` suffix (`storage.web.ts` uses localStorage because SecureStore has no web support; `DateTimeField.web.tsx` uses a native date input). Follow `apps/customer/AGENTS.md` for Expo SDK specifics.
- **Design (both apps):** Poppins (loaded in the root layout), tokens in `src/lib/theme.ts` (pastel tiles, soft shadows via `boxShadow`, black pill buttons), the kit in `src/components/ui.tsx`, and a floating pill tab bar (`FloatingTabBar`). Each app keeps its own copy of these three files: change both when the shared look changes. Text colours are tuned for WCAG AA contrast, so check contrast before changing `muted`, `faint`, `success` or `warning`. Screens hide the navigator headers and draw `Header` or `PageTitle` themselves; tab screens pass `tabBar` to `Screen` so content clears the floating bar.
- **Customer web build:** `apps/customer/public/` holds the HTML template (`index.html`), the web app manifest and its icons, which make the web app installable. App icons in both apps are interim wordmarks until the client's logo arrives.
- **App builds:** each app has an `eas.json` (`preview` and `production` profiles) and placeholder bundle ids in `app.json` (`com.aaml.app`, `com.aaml.crew`). Push and builds need `eas init` in the client's Expo account first.
- **Driver app** (`apps/driver`) follows the customer app's layout and auth, without sign-up. Location sharing lives in `src/lib/tracking.ts` (a background task registered when the root layout loads; `tracking.web.ts` watches the browser's position instead), with points queued on the device in `locationQueue.ts`. `useLocationSharing` in the signed-in layout switches between off, on duty (one point a minute) and on a job (every 5 seconds or 25 metres). The job detail route is `job/[id]`, not `jobs/[id]`, because `/jobs` is the Jobs tab. Job lists poll every 30 seconds and refresh when a push arrives.

## Legacy system (reference only)

- `backend/`: Laravel 8 taxi script ("MightyTaxi") adapted for ambulances. It has no migrations for its ambulance-specific tables or columns, uses MQTT for real-time updates, and has known security problems (public user list, raw card data sent to the server). Use it only to check how the old system behaved.
- `ambulance-booking-main/`: React Native 0.73 customer app. Its booking form fields, fonts and icons are being carried over into the new Expo app.
- `ambulance-driver-main/`: an empty React Native shell with API code from an unrelated project. Nothing to reuse.

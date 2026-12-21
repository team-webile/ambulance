# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

The repo is mid-rebuild. The plan and every locked decision are in `docs/PLAN.md`; read it before starting feature work and update it when a decision changes.

- **New system (active):** `api/`, `packages/shared/`, and later `apps/customer/` and `apps/driver/` (Expo).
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
php artisan migrate --seed          # demo accounts: admin@ / driver@ / customer@aaml.test, password "password"
php artisan serve                   # API at /api/v1, admin panel at /admin
composer test                       # Pest, against the aaml_test Postgres database
./vendor/bin/pest --filter "registers a customer"   # single test
composer analyse                    # Larastan, level 6
composer lint                       # Pint (use `composer lint -- --test` to check only)
php artisan aaml:create-admin       # create an admin on a real server
```
Tests need the docker Postgres running: PostGIS doesn't exist in SQLite.

### packages/shared (TypeScript)
```bash
pnpm install
pnpm typecheck && pnpm test         # from the repo root, runs every workspace
```

CI (`.github/workflows/ci.yml`) runs Pint, Larastan and Pest for `api/`, and typecheck plus Vitest for the JS workspaces.

## Architecture (new system)

- **API** is served under `/api/v1` (`apiPrefix` in `api/bootstrap/app.php`). Auth is Sanctum bearer tokens. Only customers and drivers can log in through the API. Admins use the Filament panel at `/admin` (`User::canAccessPanel`). Disabled users are cut off by `EnsureUserIsActive`, even with a valid token.
- **Mass assignment is a security boundary.** `User::$role`, booking status/quote/cancel fields and every `Payment` field are deliberately not fillable: set them explicitly in the workflow code, never from request input.
- **Locations** are PostGIS `geography(Point, 4326)` columns, cast to `App\Support\GeoPoint` by `App\Casts\AsGeoPoint`. Writes go through `GeoPointExpression`, which implements the query expression contract and builds SQL from floats only. Use `GeoPoint::toSql()` in raw spatial queries (for example `orderByRaw("location <-> {$point->toSql()}")`); never interpolate request strings.
- **Statuses** are backed enums in `app/Enums`. Migrations use `$table->enum(..., Enum::values())`, which Postgres enforces with check constraints. The booking lifecycle and assignment lifecycle are defined in `docs/PLAN.md` §5; status changes will go through one state machine class and be logged in `status_history`.
- **Patient fields** on bookings (`patient_name`, `patient_phone`, `notes`) use encrypted casts, so their columns are `text`.
- **Time:** every timestamp is `timestamptz` in UTC (`'timezone' => 'UTC'` in the pgsql connection).
- `Model::shouldBeStrict()` is on outside production: lazy loading and unknown attributes throw.
- Larastan needs `parseModelCastsMethod: true` (set in `phpstan.neon`) to see enum and custom casts declared in `casts()` methods.
- **`packages/shared`** holds the typed API client (`createApiClient`), response types and zod form schemas that both Expo apps will use. When an API endpoint or resource changes, update it here too.

## Legacy system (reference only)

- `backend/`: Laravel 8 taxi script ("MightyTaxi") adapted for ambulances. It has no migrations for its ambulance-specific tables or columns, uses MQTT for real-time updates, and has known security problems (public user list, raw card data sent to the server). Use it only to check how the old system behaved.
- `ambulance-booking-main/`: React Native 0.73 customer app. Its booking form fields, fonts and icons are being carried over into the new Expo app.
- `ambulance-driver-main/`: an empty React Native shell with API code from an unrelated project. Nothing to reuse.

# AAML Rebuild Plan

Status: approved direction, December 2026. This document is the source of truth for the rebuild. Update it when a decision changes.

## 1. Goal

Replace the current system (a taxi script adapted for ambulances) with a clean platform built for how AAML actually works:

1. A customer requests an ambulance (personal transport or event cover).
2. AAML staff review the request and send a quote.
3. The customer pays the quote online.
4. Staff assign one or more ambulances and crews.
5. Crews run the job from the driver app, and the customer and staff follow the ambulance live on a map.

## 2. Locked decisions

| Topic | Decision |
|---|---|
| Backend | Laravel 13, PHP 8.4+, PostgreSQL 17 with PostGIS, Redis |
| Admin panel | Filament (inside the Laravel app) |
| Real-time | Laravel Reverb (WebSockets) |
| Customer app | Expo (React Native): iOS, Android and web from one codebase |
| Driver app | Expo (React Native): iOS and Android, background GPS |
| Payments | Stripe Checkout only, USD |
| Push notifications | Expo Push (one service for both apps on iOS and Android) |
| Crew assignment | Manual, by admin |
| Data | Fresh start, nothing migrated from the old database |
| Kept from old scope | Hospitals, ambulances (fleet), event categories, add-ons |
| Dropped from old scope | Taxi fare engine, auto driver matching, MQTT, wallets, withdrawals, driver earnings, coupons, complaints, SOS, regions, old Blade admin |

Rollout: the client certifies the product using the customer app on the web plus TestFlight / Play internal testing builds, and the driver app through internal testing. Public store release happens after approval.

## 3. Repository layout

```
api/              Laravel 13: REST API, Filament admin, Reverb, Stripe, notifications
apps/customer/    Expo app (iOS, Android, web)
apps/driver/      Expo app (iOS, Android)
packages/shared/  TypeScript API client, types, zod schemas, design tokens
docs/             This plan and later technical docs
```

- JavaScript workspaces are managed with pnpm (`apps/*`, `packages/*`). `api/` is a normal Composer project.
- The old folders (`backend/`, `ambulance-booking-main/`, `ambulance-driver-main/`) stay untouched until the new system goes live, then they are removed.
- Reused from the old customer app: Poppins fonts, logo, icons, colours and the booking form fields. Screens are rebuilt in Expo, not upgraded in place.

## 4. Roles

| Role | Uses | Can do |
|---|---|---|
| Customer | Customer app | Create and manage own bookings, pay, track own ambulance |
| Driver | Driver app | See and update own assigned jobs, send location |
| Admin | Filament panel | Everything: quote, assign, manage fleet, users and settings |

A simple `role` column plus Laravel policies covers this. No permissions package in v1. A separate "dispatcher" role can be added later if the client needs one.

Driver accounts are created by admins. Customers sign up themselves.

## 5. Booking lifecycle

```
requested -> quoted -> confirmed -> assigned -> in_progress -> completed
     |          |           |           |
     +----------+-----------+-----------+--> cancelled
requested -> declined
```

| Status | Set by | Meaning |
|---|---|---|
| requested | Customer | Request submitted, waiting for a quote |
| declined | Admin | AAML cannot serve the request (reason required) |
| quoted | Admin | Price set, waiting for payment |
| confirmed | Stripe webhook | Payment received |
| assigned | Admin | All requested ambulances have a crew |
| in_progress | System | First assigned ambulance starts driving |
| completed | System | All assignments completed |
| cancelled | Customer (before payment) or admin (any time before completion) | Refunds after payment are done by admin from the panel |

Each assignment (one ambulance plus its driver on a booking) has its own status:

`assigned -> en_route -> on_scene -> transporting -> completed` (or `cancelled` when the booking is cancelled)

`transporting` is skipped for event cover. Every status change, on bookings and assignments, is written to a history table with who did it and when.

Booking changes go through `BookingWorkflow` and assignment changes through `DispatchWorkflow`, so the rules live in two small classes that are tested on their own. Dispatch rules (built in Phase 4):
- Crews are assigned only to a paid (confirmed) booking. The booking becomes `assigned` once every requested ambulance has a crew.
- An admin can remove a crew that hasn't started. A booking that was `assigned` goes back to `confirmed`.
- A crew can set off only when the whole booking is crewed. A driver, and an ambulance, can be on one underway job at a time.
- Starting a job puts the driver on duty and the ambulance "on a job". Finishing frees the ambulance, unless an admin marked it out of service meanwhile. A driver can't go off duty mid-job.
- The first crew setting off moves the booking to `in_progress`; the last crew finishing completes it.
- Drivers see patient and customer contact details only until their job is finished.

## 6. Data model

Database: PostgreSQL with the PostGIS extension. Every location (the lat and lng pairs below) is stored as a PostGIS `geography(Point, 4326)` column, with a spatial index where we search by distance (for example "nearest available ambulance" on the admin map). Fixed lists such as statuses use PHP enums backed by check constraints. Money is stored as integer cents. All times are stored in UTC (`timestamptz`).

**users**: id, name, email (unique), phone, password, role (customer, driver, admin), is_active, email_verified_at, last_lat, last_lng, last_location_at, on_duty, timestamps, soft deletes

**device_tokens**: id, user_id, expo_push_token, platform, last_used_at

**ambulances**: id, call_sign, plate_number, type, status (available, on_job, out_of_service), notes, timestamps

**hospitals**: id, name, address, lat, lng, phone, is_active

**event_categories**: id, name, is_active, sort_order

**addons**: id, name, description, is_active, sort_order
(Oxygen, stair carry, extra medic, bariatric patient and similar. Admins can edit the list without a code change.)

**bookings**:
- id, customer_id, type (personal, event), status. The booking number (for example `AAML-000123`) is computed from the id, not stored.
- pickup_address, pickup_lat, pickup_lng
- dropoff_address, dropoff_lat, dropoff_lng, hospital_id (nullable)
- starts_at, ends_at (ends_at for events)
- ambulance_count
- patient_name, patient_phone, notes (personal)
- event_category_id, event_name, expected_attendees (event)
- distance_m, duration_s (from Google at request time)
- quote_amount_cents, quote_note, quoted_at, quoted_by
- decline_reason, cancel_reason, cancelled_by, cancelled_at
- timestamps

**booking_addon**: booking_id, addon_id, quantity

**booking_assignments**: id, booking_id, ambulance_id, driver_id, status, assigned_by, started_at, completed_at, timestamps

**status_history**: id, subject_type, subject_id (booking or assignment), from_status, to_status, actor_id, note, created_at

**assignment_locations**: id, assignment_id, lat, lng, heading, speed, accuracy, recorded_at
(Indexed on assignment_id and recorded_at. Pruned by a scheduled job after a retention period the client chooses.)

**payments**: id, booking_id, stripe_checkout_session_id, stripe_payment_intent_id, amount_cents, currency (usd), status (pending, paid, failed, refunded), paid_at, refunded_at, receipt_url, timestamps

**settings**: key, value (contact email, company details, terms and privacy text, quote expiry hours)

Plus Laravel's own tables: notifications, jobs, failed_jobs, personal_access_tokens, cache, sessions.

Every table is created by a migration. A seeder creates one admin, sample add-ons, event categories and hospitals for local and staging use.

## 7. API (v1)

Base path `/api/v1`. JSON only. Auth is a Sanctum bearer token. Responses use API Resources and one error format. Input is validated by Form Requests.

**Auth and account**
| Method | Path | Who |
|---|---|---|
| POST | /auth/register | public (customers only) |
| POST | /auth/login | public |
| POST | /auth/logout | any |
| POST | /auth/forgot-password | public |
| POST | /auth/reset-password | public |
| GET | /me | any |
| PATCH | /me | any |
| PUT | /me/password | any (signs out the user's other devices) |
| DELETE | /me | customer (account deletion, required by the app stores) |
| POST | /me/device-tokens | any |
| DELETE | /me/device-tokens/{token} | any |

**Reference data**
| GET | /addons, /event-categories, /hospitals | customer |
| GET | /app-info | public: company name, contact email and phone, terms and privacy text (admin Settings page) |

**Address search** (proxied to Google Places and Routes, so no key ships in the apps; 60 requests a minute per user)
| GET | /places/autocomplete?input=&session= | customer |
| GET | /places/{placeId}?session= | customer |

**Customer bookings**
| Method | Path | Notes |
|---|---|---|
| POST | /bookings/estimate | Distance and duration for the chosen addresses |
| POST | /bookings | Create a request (20 an hour per user) |
| GET | /bookings?scope=active\|past | Own bookings, 20 per page |
| GET | /bookings/{id} | Detail with history, quote and crews (call sign, driver's first name, status) |
| POST | /bookings/{id}/cancel | Allowed before payment |
| POST | /bookings/{id}/checkout | Returns a Stripe Checkout URL. Body: `platform` (web or native). 409 once the quote has expired |
| GET | /bookings/{id}/tracking | Each crew's latest position and ETA. Position only while the crew is on the job |

**Notifications**
| GET | /notifications | any |
| POST | /notifications/read | any |

**Driver**
| Method | Path | Notes |
|---|---|---|
| POST | /driver/duty | Go on or off duty |
| GET | /driver/jobs?scope=active\|past | Own jobs: open ones soonest first (not paginated), or finished ones, 20 per page |
| GET | /driver/jobs/{assignment} | Job detail, with the other crews on the booking |
| POST | /driver/jobs/{assignment}/status | Next status only. Sending the current status again changes nothing |
| POST | /driver/locations | Batch of up to 200 GPS points. 409 when off duty. Points already stored are skipped |

**Other**
| POST | /webhooks/stripe | Signature verified |
| POST | /broadcasting/auth | Reverb private channel auth, with the app's API token |

Single objects are returned bare. Lists are always wrapped in `data`, and paginated lists add `meta` and `links`. A status change that the lifecycle does not allow returns 409 with a `message`.

The TypeScript client in `packages/shared` mirrors these endpoints with typed functions and zod schemas, so both apps call the API the same way.

## 8. Real-time tracking

**Driver app**
- Uses `expo-location` with a background task (`expo-task-manager`). Android shows a foreground service notification while tracking. iOS asks for "Always" location permission, with a clear explanation screen first.
- On a job: a point every 5 seconds or 25 metres. On duty with no job: every 60 seconds. Off duty: no tracking.
- Points are queued on the device and sent in batches, so short signal losses don't lose data.
- Before going on duty the app explains why it needs location and asks for "Always". Today shows a warning while location is off or only allowed while the app is open.

**Server**
- Updates the driver's last known position (never moved back by a late batch) and stores points against the job that is underway. Points from before the job started (with a minute's grace for phone clocks) are not stored against it.
- Broadcasts on Reverb, on `private-booking.{id}` (the booking's customer and admins): `crew.location` for each new position and `crew.status` when a crew moves to a new status. Broadcasts are queued, so a queue worker must run.
- A crew's position is only shared while it is on the job (on the way, on scene, transporting).
- ETA is calculated with the Google Routes API at most once a minute per crew, to the pickup while on the way and to the drop-off while transporting.
- GPS history is deleted after `LOCATION_RETENTION_DAYS` (default 90, see question 3) by a daily `model:prune`.

**Customer app and admin panel**
- The customer app subscribes to the booking's channel and moves the marker live. While the live connection is down it polls `GET /bookings/{id}/tracking` every 15 seconds.
- The web build of the customer app uses Google Maps JavaScript (`EXPO_PUBLIC_GOOGLE_MAPS_BROWSER_KEY`). iOS uses Apple Maps and Android Google Maps through `react-native-maps` (`GOOGLE_MAPS_ANDROID_KEY` at build time). Without a key the web build lists the crews with their ETA instead of a map.
- The admin panel refreshes its maps every 10 seconds instead of using the live connection, because it has no front-end build. The Live map page and the dashboard show every on-duty driver; each booking page shows its crews. Maps need `GOOGLE_MAPS_BROWSER_KEY`; without it they list positions with "Open in Maps" links.

## 9. Payments

1. Admin enters the quote in Filament. The booking becomes `quoted` and the customer is notified.
2. The customer taps Pay. The API (`POST /bookings/{id}/checkout`) creates a Stripe Checkout Session for the quoted amount in USD, with the booking id in its metadata, and records a `pending` payment. Any earlier open session for the booking is expired first, so the customer can never pay twice. If an earlier session can't be expired (it is being paid), the API answers 409 and the customer waits for the webhook.
3. The app opens the Checkout page (`expo-web-browser` auth session on mobile, a redirect on web). Card details only ever go to Stripe. Stripe only returns to http(s) URLs, so the mobile app comes back through `GET /checkout/return/{booking}`, which redirects to `aaml://bookings/{id}?checkout=success`.
4. Stripe calls `/webhooks/stripe` with `checkout.session.completed`. Only the webhook marks the payment `paid` and moves the booking to `confirmed`. The success redirect only shows a "confirming payment" screen, which polls until the booking is confirmed. If the booking was cancelled, or re-quoted, while the customer was in Checkout, the payment is refunded straight away.
5. Refunds are full refunds, done by an admin in Filament: "Cancel booking" on a paid booking refunds by default, and "Refund payment" covers a cancelled booking that was not refunded at cancellation. Refunds made in the Stripe dashboard are picked up from `charge.refunded` (full refunds only). Partial refunds wait for the client's refund policy (question 2).
6. Expired sessions (`checkout.session.expired`) mark the payment `failed`, which means "not completed".

Without `STRIPE_SECRET`, local development uses a simulated checkout page (`/dev/checkout/{session}`) that completes the payment the same way the webhook does. Production refuses to start without the key.

Webhook events to enable in Stripe: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`, `charge.refunded`.

We use the official `stripe/stripe-php` SDK directly. Laravel Cashier is built around subscriptions and saved customers, which v1 doesn't need.

## 10. Notifications

| Event | Customer | Driver | Admin |
|---|---|---|---|
| Booking requested | Email (request received) | | Email + panel alert |
| Quote sent | Push + email | | |
| Booking declined | Push + email | | |
| Payment received | Push + email receipt | | Panel alert |
| Crew assigned | Push | Push (new job) | |
| Ambulance en route / on scene | Push | | |
| Booking completed | Email | | |
| Booking cancelled | Push + email | Push if assigned | Panel alert |

Every notification is also stored in the database for the in-app list. Email and push go through queued jobs. The web build of the customer app relies on email and the in-app list (web push can be added later).

How it is built:
- `BookingWorkflow` fires `BookingStatusChanged` after each commit, and `SendBookingNotifications` maps it to the rows above. Crew moves (`CrewStatusChanged`) give the en route and on scene pushes. `DispatchWorkflow` notifies drivers directly when a crew is assigned, removed or cancelled (removal also sends a push, not listed above).
- Each notification is a Laravel notification queued after commit, on the `database`, `mail` and `ExpoPushChannel` channels. Expo push tokens that come back as `DeviceNotRegistered` are deleted.
- Apps read the in-app list from `GET /notifications` (`meta.unread_count` drives the bell dot) and mark items read with `POST /notifications/read`. A push tap opens the booking (customer) or job (driver).
- Admin alerts use Filament's database notifications (the bell in the panel, refreshed every 30 seconds).
- Push needs an EAS project id in each app (`eas init`). Without it the apps skip registration and rely on the in-app list. `EXPO_ACCESS_TOKEN` is optional, for Expo's enhanced push security.
- The driver job lists still poll every 30 seconds as a fallback, and refresh as soon as a push arrives.

## 11. Admin panel (Filament)

- **Dashboard:** requests waiting for a quote, quotes waiting for payment, today's jobs, live fleet map widget
- **Bookings:** list with status tabs and filters. The detail page shows the full timeline, the map and actions: Quote, Decline, Assign ambulances, Cancel, Refund
- **Live map:** all on-duty ambulances with their status
- **Ambulances, Drivers, Customers, Admins**
- **Hospitals, Event categories, Add-ons**
- **Payments:** read-only list with Stripe links
- **Settings:** contact email, company details, terms and privacy text, quote expiry

## 12. App screens

**Customer app**
- Welcome, Sign up, Sign in, Forgot password
- Home: "Book an ambulance" button and the active booking card
- New booking, step by step:
  1. Type (personal or event)
  2. Where (pickup, drop-off or hospital)
  3. When
  4. Needs (ambulance count, add-ons, patient or event details)
  5. Review and submit
- My bookings (list) and Booking detail (status timeline, quote, Pay button, live map once assigned, cancel)
- Payment result
- Notifications
- Profile, Edit profile, Terms, Privacy, Delete account

**Driver app**
- Sign in
- Location permission explainer
- Home: on/off duty switch and the current job
- Jobs: today, upcoming and past
- Job detail: customer and patient contact, addresses, notes, add-ons, "Navigate" (opens Google or Apple Maps), next-status button
- Profile

## 13. Quality and security

- Policies on every booking and assignment route, so users only see their own data. Tests cover them.
- No card data on our servers. Stripe webhook signatures are verified.
- Rate limits on login, register, password reset and location upload.
- Sensitive patient fields are encrypted at rest with Laravel's encrypted casts. We collect only what the crew needs.
- Secrets live only in environment variables. Nothing secret is committed.
- Security headers on every response (nosniff, frame options, referrer policy, HSTS over https). Staging and production force https links, refuse to boot without Google Maps and Stripe keys, and `php artisan aaml:check-deploy` fails a deploy that is unsafe (debug on, http URLs, local Reverb keys, a test Stripe key in production).
- The apps sign a user out only when the API rejects their token (401). With no signal they keep the session and offer a retry.
- Accessibility: every control has a role and label, screen titles are headings, selected and busy states are announced, errors are live regions, text follows the phone's size (capped so layouts hold) and text colours meet WCAG AA contrast.
- **Backend checks:** Pest feature tests for every endpoint, unit tests for the state machine, webhook tests with Stripe fixtures, Larastan (static analysis) and Pint (formatting).
- **App checks:** TypeScript strict mode, ESLint, and tests for the shared API client and the booking form validation.
- **CI:** GitHub Actions runs all of the above on every push.

## 14. Environments

- **Local:** Docker Compose with PostgreSQL (PostGIS image), Redis, Reverb, a queue worker and Mailpit. Stripe test mode with `stripe listen` for webhooks.
- **Staging:** used for client certification, with Stripe test mode.
- **Production:** after approval, with Stripe live mode.
- **App builds:** EAS Build (`eas.json` in each app: `preview` for internal testers, `production` for TestFlight and the Play internal track). EAS Update can be added once the apps have EAS project ids.

Server processes, environment variables, the Stripe webhook, backups and the app release steps are in `docs/DEPLOY.md`. The go-live runbook (client prerequisites, production setup, store submission, launch-day checks, rollback) is `docs/LAUNCH.md`, and draft store text with the App Privacy and Data safety answers is `docs/STORE_LISTINGS.md`.

## 15. Build phases

| Phase | Delivers | Client can see |
|---|---|---|
| 1. Foundation (built) | Monorepo, Laravel app, auth, roles, migrations, seeders, CI, Filament login | Admin login on staging |
| 2. Booking requests (built) | Customer sign up and booking flow, admin booking list and quoting | Customer creates a request on the web, admin quotes it |
| 3. Payments (built) | Stripe Checkout, webhook, receipts, refunds | End-to-end paid booking (test cards) |
| 4. Dispatch (built) | Fleet and driver management, assignment, driver app job flow | Admin assigns, driver runs the job |
| 5. Live tracking (built) | Background GPS, Reverb, live maps, ETA | Customer and admin watch the ambulance move |
| 6. Notifications (built) | Push, email and in-app for every event in section 10 | Full notification set |
| 7. Certification (in progress) | Polish, accessibility pass, staging hardening, TestFlight and Play internal builds | Complete product for sign-off |
| 8. Launch (prepared) | Production setup, store listings, public release | Live product |

## 16. Questions for the client

1. **Patient data and compliance:** which country or state is the client in, and does HIPAA (or a local equivalent) apply? This affects hosting, data retention and what patient details we collect. It also sets the admin panel's time zone (`ADMIN_TIMEZONE`).
2. **Quote rules:** how long does a quote stay valid? What is the cancellation and refund policy after payment? Do they need partial refunds (only full refunds are built)?
3. **Location history:** how long should GPS history be kept?
4. **Ambulance types:** do they need types (for example BLS / ALS) for customers to choose from, or only for internal assignment?
5. **Accounts:** the client should own the Stripe account, Apple Developer and Google Play accounts, Google Maps billing, and the domain.
6. **Hosting:** Laravel Cloud, or Forge with a VPS (DigitalOcean, AWS or similar)?
7. **Brand:** final logo, colours, app names ("AAML" and "AAML Crew"?), terms and privacy text. The app icons are interim "AAML" wordmarks. The in-app and admin logo is a white cross on red, close to protected emblems (Red Cross, Swiss cross) that app stores can reject, so the final logo should avoid a plain cross.
8. **Patient not transported:** on a patient transport, a crew must go through "Transporting" before completing. Should a crew be able to complete from "On scene" when the patient isn't taken (refusal, treated on site)?
9. **Quote expiry:** quotes stay payable for 48 hours by default (Settings page). After that the customer can't pay and the admin sends a new quote. Should expired quotes also cancel themselves after a while?
10. **App ids:** the bundle ids `com.aaml.app` (AAML) and `com.aaml.crew` (AAML Crew) are placeholders. They are permanent once the apps are in the stores, so the client should confirm them (usually their domain reversed).
11. **Expo account:** the client should own the Expo account the apps are built from (EAS Build, push credentials, store submission).

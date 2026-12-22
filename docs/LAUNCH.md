# Launch runbook

The steps from a signed-off staging build to AAML running in public. Server and build details are in `docs/DEPLOY.md`; draft store text and privacy answers are in `docs/STORE_LISTINGS.md`.

## 1. Before launch: what the client provides

| Item | Why it blocks launch |
|---|---|
| Hosting choice (PLAN.md §16) | Production server |
| Domain, with DNS access | `api.`, `app.` and `ws.` addresses, email sending |
| Stripe account, activated for live payments | Live checkout and refunds |
| Google Cloud billing account | Address search, routes and maps |
| Apple Developer account (organisation) | TestFlight and App Store |
| Google Play developer account (organisation) | Play internal testing and release |
| Expo account | App builds, push credentials, store submission |
| Confirmed app ids (`com.aaml.app`, `com.aaml.crew` are placeholders) | Permanent once published |
| Logo and final app names | Icons, store listings, emails (the current icons are interim AAML wordmarks) |
| Terms of service and privacy policy, reviewed by their lawyer | Required by both stores and shown in the apps |
| Support email and phone | Store listings and the apps' Help section |
| Answers to PLAN.md §16 (compliance, refunds, quote expiry, GPS retention) | They change settings and possibly the hosting |

Organisation developer accounts need a D-U-N-S number, which can take one to two weeks. Start them first.

## 2. Production setup

1. Create the production server and environment as in DEPLOY.md, with live Stripe keys and `APP_ENV=production`.
2. Run the deploy steps. `php artisan aaml:check-deploy` must end with "Ready." and no warnings.
3. Seed only the reference data: `php artisan db:seed --class=ReferenceDataSeeder --force`. Never the full seeder (demo accounts).
4. Create the real admins with `php artisan aaml:create-admin`.
5. In the admin panel: Settings (company details, quote expiry, terms, privacy), hospitals, event categories, add-ons, ambulances and driver accounts.
6. Add the live Stripe webhook and put its signing secret on the server.
7. Deploy the customer web app to `app.<domain>` (DEPLOY.md §4) and set `FRONTEND_URL` and `CORS_ALLOWED_ORIGINS` to it.
8. Turn on daily database backups and restore one to a scratch database to prove it works.
9. Point an uptime monitor at `https://api.<domain>/up`.

## 3. App store submission

Submit early: review can take days, and Google reviews background location separately.

1. Production builds: `eas build --profile production --platform all` in each app, with the production environment variables set on expo.dev.
2. iOS: `eas submit --platform ios`, then add internal testers in TestFlight. Fill in App Privacy and the review notes, with a review account for each app.
3. Android: `eas submit --platform android` to the internal testing track. Fill in Data safety, the content rating questionnaire and, for AAML Crew, the background location declaration with its video.
4. AAML Crew is for AAML's own crews only. Ask Apple for unlisted distribution and use a closed or private track on Google Play, so it doesn't appear in public search. The review still applies.
5. When the client has tested the store builds, submit AAML (customer) for public release.

The review accounts are a real customer and a real driver on production, created for the reviewers. Delete them after approval.

## 4. Launch day checks

Run these on production with real phones (one iPhone, one Android), the web app and a live card. Refund the payment afterwards.

- [ ] Customer signs up, books a patient transport, gets the "request received" email
- [ ] Admin sees the alert in the panel bell and sends a quote; the customer gets the push and email
- [ ] Customer pays with a live card; the booking confirms and the receipt email arrives
- [ ] Admin assigns a crew; the driver gets the "new job" push
- [ ] Driver goes on duty and runs the job; the customer sees the ambulance move and gets the status pushes
- [ ] The job completes and the customer gets the completion email
- [ ] Admin cancels and refunds the booking; the refund shows in Stripe
- [ ] Password reset email opens the web app and works
- [ ] `/up` is green, the queue worker and Reverb are running, no failed jobs (`php artisan queue:failed`)

## 5. If something goes wrong

- **API bug:** deploy the previous release. If the bad release had migrations, check them first: when they only add tables or columns, the previous code runs on the newer schema. Never roll back a migration on production without a backup taken just before.
- **App bug:** submit a fixed build. The apps get their data from the API, so many problems can be fixed on the server without a new build.
- **Payments:** if the webhook fails, Stripe retries for up to three days. Fix the cause and the bookings confirm themselves.
- **Live tracking down:** the customer app falls back to polling every 15 seconds while Reverb is unreachable.

## 6. After launch

- Merge the `rebuild/phase-*` branches into `main`, and delete `backend/`, `ambulance-booking-main/` and `ambulance-driver-main/` as CLAUDE.md says.
- Protect `main`, and make CI required for merging.
- Watch failed jobs, Stripe webhook deliveries and the uptime monitor daily for the first two weeks.
- Clear test data the client created on staging before reusing it for the next release.

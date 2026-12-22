# Store listings (drafts)

Draft text and answers for App Store Connect and the Google Play Console. The client should check every line, especially the company details, the service area and the privacy answers, before anything is submitted. Character limits are in brackets.

## AAML (customer app)

**Name** [30]: AAML: Ambulance Booking

**Subtitle, iOS** [30]: Book transport and event cover

**Short description, Google Play** [80]: Book an ambulance for patient transport or event cover and follow it live.

**Description** [4000]:

> AAML makes booking a non-emergency ambulance simple.
>
> Book patient transport to or from hospital, or medical cover with crews on site for your event. Tell us where and when, add what the patient needs, and AAML sends you a price. You only pay once you have seen it.
>
> - Book in a few steps: pickup, destination or hospital, date and time, and any needs such as oxygen or a stair carry.
> - See the price before you pay, then pay securely by card. AAML never sees your card details.
> - Get updates by notification and email as your booking moves along.
> - Follow your ambulance live on the map, with an arrival estimate, once the crew is on the way.
> - Keep all your bookings, receipts and updates in one place.
>
> AAML is for planned transport and event cover. In a life-threatening emergency, call 911.

**Keywords, iOS** [100]: ambulance,patient transport,medical transport,event medical cover,hospital transfer,non emergency

**Category:** Medical (secondary: Health & Fitness on iOS)

**Support URL / email:** the client's support page or email. **Privacy policy URL:** a public page with the same text as the in-app privacy policy (the stores need a URL; the API's `/app-info` text is only for the apps).

## AAML Crew (driver app)

For AAML's own crews only: unlisted on the App Store, a closed or private track on Google Play (LAUNCH.md §3).

**Name** [30]: AAML Crew

**Short description** [80]: Jobs, navigation and live location sharing for AAML ambulance crews.

**Description:**

> AAML Crew is the work app for AAML ambulance crews. Accounts are created by AAML dispatch.
>
> - See today's and upcoming jobs, with addresses, patient contact and notes.
> - Open turn-by-turn directions: Apple Maps on iPhone, Google Maps on Android.
> - Move each job along: on the way, on scene, transporting, completed.
> - Go on duty to share your location with dispatch, and with the customer while you are on their job. Nothing is shared when you are off duty.

**Category:** Business (Medical also fits)

## Review notes

**AAML:** "Sign in with the review account below. To see the full flow, create a booking; our team will send a quote within a few minutes during the review window so you can view the payment screen. Please don't complete a payment: real cards are charged. The app is for planned, non-emergency transport and shows the emergency number on the first screen."

**AAML Crew:** "Sign in with the review driver account below. The account has a test job assigned. Location is shared only while the driver is on duty: the app explains this before asking for permission, and 'Always' is needed so dispatch can see the ambulance with the screen off during a job."

Give each a real review account on production (LAUNCH.md §3), and have someone ready to send the quote while the review is open.

## Privacy answers

From what the apps send to the API. Neither app has analytics, advertising or tracking SDKs, and nothing is shared with data brokers. Card details go straight to Stripe.

**App Store: App Privacy ("Data linked to the user", none used for tracking)**

| Data | AAML | AAML Crew | Purpose |
|---|---|---|---|
| Name, email address, phone number | Yes | Yes | App functionality |
| Physical address (pickup and drop-off) | Yes | No | App functionality |
| Health (patient notes such as mobility needs, and add-ons such as oxygen or infection control) | Yes | No | App functionality |
| Other contact info (patient's name and phone) | Yes | No | App functionality |
| Precise location (device GPS) | No | Yes | App functionality |
| Purchase history (paid bookings) | Yes | No | App functionality |
| Device ID (push notification token) | Yes | Yes | App functionality |

**Google Play: Data safety**

- Data collected: personal info (name, email, phone, address), health info (AAML only), location, approximate and precise (AAML Crew only, including in the background), financial info: purchase history (AAML only), app info: none, device or other IDs (push token).
- Data shared with third parties: no. Stripe, Expo push and Google Maps act as service providers for AAML, which Google doesn't count as sharing.
- Encrypted in transit: yes. Users can ask for deletion: yes, AAML has it in the app (Account, Delete my account); for AAML Crew, deletion goes through dispatch.

**Age rating:** no objectionable content. Answer "none" throughout; expect 4+ (iOS) and Everyone (Google).

## Screenshots to take

On staging, with sample data that shows no real patients. iPhone 6.9" and 6.5", Android phone; the customer app also needs iPad screenshots because `supportsTablet` is on (or turn tablet support off).

AAML: welcome screen, booking form, quote with the Pay button, live tracking map, notifications list.

AAML Crew: today's jobs, job detail, location explainer, a job in progress.

<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'google_maps' => [
        // Server-side key with the Places API (New) and Routes API enabled.
        'key' => env('GOOGLE_MAPS_API_KEY'),
        // Optional ISO country code to limit address search, for example "us".
        'country' => env('GOOGLE_MAPS_COUNTRY'),
        // Browser key for the admin panel's maps (Maps JavaScript API), restricted to the admin domain.
        // Without it the admin panel lists positions instead of drawing a map.
        'browser_key' => env('GOOGLE_MAPS_BROWSER_KEY'),
    ],

    'expo' => [
        // Optional. Only needed if "enhanced push security" is turned on for the Expo project.
        'access_token' => env('EXPO_ACCESS_TOKEN'),
    ],

    'stripe' => [
        // Secret key (sk_test_... or sk_live_...). Without it, local development uses a simulated checkout.
        'secret' => env('STRIPE_SECRET'),
        // Signing secret of the webhook endpoint (whsec_...), for /api/v1/webhooks/stripe.
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
    ],

];

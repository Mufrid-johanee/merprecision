<?php

return [
    'sms' => [
        'provider' => env('SMS_PROVIDER', 'log'),
        'gateway_url' => env('SMS_GATEWAY_URL'),
        'api_key' => env('SMS_API_KEY'),
        'twilio_sid' => env('TWILIO_SID'),
        'twilio_token' => env('TWILIO_TOKEN'),
        'twilio_from' => env('TWILIO_FROM'),
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
    ],

    'firebase' => [
        'api_key' => env('FIREBASE_API_KEY'),
        'project_id' => env('FIREBASE_PROJECT_ID'),
        'admin_email' => env('ADMIN_EMAIL'),
        'admin_secret_code' => env('ADMIN_SECRET_CODE', 'MED@Admin2024'),
    ],

    'daily' => [
        'api_key' => env('DAILY_API_KEY'),
        'domain' => env('VITE_DAILY_DOMAIN', 'medprecision.daily.co'),
    ],

    'sslcommerz' => [
        'store_id' => env('SSLC_STORE_ID'),
        'store_password' => env('SSLC_STORE_PASSWORD'),
        'sandbox' => env('SSLC_SANDBOX', true),
    ],
];

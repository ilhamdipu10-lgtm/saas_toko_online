<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Subscription Plan
    |--------------------------------------------------------------------------
    | Tokoku sells a single standard plan billed every 30 days in IDR.
    */

    'plan' => [
        'code' => 'standard',
        'name' => 'Standar',
        'price' => 19900,
        'currency' => 'IDR',
        'interval_days' => 30,
    ],

    'trial_days' => 14,
    'grace_days' => 3,
    'reminder_days' => 3,

    'doku' => [
        'client_id' => env('DOKU_CLIENT_ID'),
        'secret_key' => env('DOKU_SECRET_KEY'),
        'is_production' => (bool) env('DOKU_IS_PRODUCTION', false),
        'webhook_url' => env('DOKU_WEBHOOK_URL'),
    ],

];

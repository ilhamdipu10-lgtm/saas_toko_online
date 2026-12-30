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

    'midtrans' => [
        'server_key' => env('MIDTRANS_SERVER_KEY'),
        'client_key' => env('MIDTRANS_CLIENT_KEY'),
        'is_production' => (bool) env('MIDTRANS_IS_PRODUCTION', false),
    ],

];

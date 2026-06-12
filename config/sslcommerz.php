<?php

return [
    'store_id' => env('SSLC_STORE_ID'),
    'store_password' => env('SSLC_STORE_PASSWORD'),
    'sandbox' => filter_var(env('SSLC_SANDBOX', true), FILTER_VALIDATE_BOOLEAN),
    'mode' => filter_var(env('SSLC_SANDBOX', true), FILTER_VALIDATE_BOOLEAN) ? 'sandbox' : 'live',
    'middleware' => 'web',
    'success_url' => '/api/v1/payment/success',
    'failed_url' => '/api/v1/payment/fail',
    'cancel_url' => '/api/v1/payment/cancel',
    'ipn_url' => '/api/v1/payment/ipn',
    'return_response' => 'html',
];

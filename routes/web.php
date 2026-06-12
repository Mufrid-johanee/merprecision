<?php

use App\Http\Controllers\PrescriptionDownloadController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => 'MedPrecision API',
        'version' => 'v1',
        'health' => '/up',
    ]);
});

Route::get('/prescriptions/{prescription}/download', PrescriptionDownloadController::class)
    ->name('prescriptions.download')
    ->middleware('signed');

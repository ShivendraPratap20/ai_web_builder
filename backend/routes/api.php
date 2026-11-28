<?php

use App\Http\Controllers\WebsitePreferenceController;
use App\Http\Controllers\PreferenceExtractionController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Log;

Route::post('/receive-data', function (Request $request) {

    $data = $request->all();

    // Print received data in Laravel log
    Log::info('Received JSON Data:', $data);

    // Print data in terminal
    dump($data);

    return response()->json([
        'success' => true,
        'message' => 'Data received successfully',
        'data' => $data
    ]);
});

Route::post('/signup', [AuthController::class, 'registerUser']);
Route::post('/login', [AuthController::class, 'userLogin']);
Route::post('/websitePreference', [WebsitePreferenceController::class, 'store']);
Route::post('/preferenceExtraction/{projectID}', [PreferenceExtractionController::class, 'extract'] );
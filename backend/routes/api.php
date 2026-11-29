<?php

use App\Http\Controllers\WebsitePreferenceController;
use App\Http\Controllers\PreferenceExtractionController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\ProjectController;


Route::post('/receive-data', function (Request $request) {

    $data = $request->all();

    Log::info('Received JSON Data:', $data);

    dump($data);

    return response()->json([
        'success' => true,
        'message' => 'Data received successfully',
        'data' => $data
    ]);
});

Route::post('/signup', [AuthController::class, 'registerUser']);
Route::post('/login', [AuthController::class, 'userLogin']);

Route::middleware('jwt')->group(function () {
    Route::get('/me', function (Request $request) {
        return response()->json(['status' => true, 'data' => $request->user()]);
    });

    Route::post('/websitePreference', [WebsitePreferenceController::class, 'store']);
    Route::post('/preferenceExtraction/{projectID}', [PreferenceExtractionController::class, 'extract'] );
    Route::get('/myProject', [ProjectController::class, 'getMyProjects']);
    Route::get('/projectConflict/{uuid}', [ProjectController::class, 'getProjectConflict']);
    Route::post('/resolveConflict/{uuid}',[ProjectController::class, 'resolveConflicts']);
    Route::get('/project/{id}/blueprint',[ProjectController::class, 'getBluePrint']);

   
});
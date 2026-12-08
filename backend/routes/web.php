<?php

use App\Http\Controllers\Api\CollectionController;
use App\Http\Controllers\Api\DriveController;
use App\Http\Controllers\Auth\GoogleController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json(['name' => config('app.name'), 'status' => 'ok']));

Route::prefix('auth/google')->group(function (): void {
    Route::get('/redirect', [GoogleController::class, 'redirect'])->name('auth.google.redirect');
    Route::get('/callback', [GoogleController::class, 'callback'])->name('auth.google.callback');
});

Route::middleware('auth')->group(function (): void {
    Route::prefix('drive')->group(function (): void {
        Route::get('/connect', [DriveController::class, 'redirect'])->name('drive.connect');
        Route::get('/callback', [DriveController::class, 'callback'])->name('drive.callback');
        Route::get('/status', [DriveController::class, 'status'])->name('drive.status');
    });
    Route::apiResource('api/collections', CollectionController::class);
});

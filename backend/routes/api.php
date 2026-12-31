<?php

use App\Http\Controllers\CustomerAuthController;
use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PublicInvitationController;
use App\Http\Controllers\PublicSettingsController;
use Illuminate\Support\Facades\Route;

Route::post('/enquiries', [EnquiryController::class, 'store'])->middleware('throttle:5,1');
Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
Route::get('/site-settings', [PublicSettingsController::class, 'show']);
Route::get('/public-invitations/{token}', [PublicInvitationController::class, 'show'])->middleware('throttle:60,1');

Route::prefix('customer')->name('customer.')->group(function () {
    Route::post('/register', [CustomerAuthController::class, 'register'])
        ->middleware('throttle:10,1')->name('register');
    Route::post('/login', [CustomerAuthController::class, 'login'])
        ->middleware('throttle:5,1')->name('login');
    Route::post('/forgot-password', [CustomerAuthController::class, 'forgotPassword'])
        ->middleware('throttle:5,1')->name('forgot-password');
    Route::post('/reset-password', [CustomerAuthController::class, 'resetPassword'])
        ->middleware('throttle:5,1')->name('reset-password');

    Route::middleware('customer')->group(function () {
        Route::get('/me', [CustomerAuthController::class, 'me'])->name('me');
        Route::post('/logout', [CustomerAuthController::class, 'logout'])->name('logout');
    });
});

<?php

use App\Http\Controllers\OrderController;
use App\Http\Controllers\PublicSettingsController;
use App\Http\Controllers\PublicInvitationController;
use Illuminate\Support\Facades\Route;

Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:10,1');
Route::get('/site-settings', [PublicSettingsController::class, 'show']);
Route::get('/public-invitations/{token}', [PublicInvitationController::class, 'show'])->middleware('throttle:60,1');

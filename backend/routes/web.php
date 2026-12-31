<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AdminEnquiryController;

Route::get('/', function () {
    return redirect()->route('admin.dashboard');
});

Route::middleware('guest')->group(function () {
    Route::get('/admin/login', fn () => view('admin.login'))->name('login');
    Route::post('/admin/login', function (Request $request) {
        $credentials = $request->validate(['email' => ['required', 'email'], 'password' => ['required', 'string']]);
        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors(['email' => 'Those sign-in details were not recognized.'])->onlyInput('email');
        }
        $request->session()->regenerate();
        if (! $request->user()->is_admin) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return back()->withErrors(['email' => 'This account does not have admin access.']);
        }
        return redirect()->intended(route('admin.dashboard'));
    })->middleware('throttle:5,1')->name('admin.login.submit');
});

Route::post('/admin/logout', function (Request $request) {
    Auth::logout();
    $request->session()->invalidate();
    $request->session()->regenerateToken();
    return redirect()->route('login');
})->middleware('auth')->name('admin.logout');

Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/profile', [AdminController::class, 'editProfile'])->name('profile.edit');
    Route::put('/profile', [AdminController::class, 'updateProfile'])->name('profile.update');
    Route::get('/administrators', [AdminController::class, 'administrators'])->name('administrators');
    Route::post('/administrators', [AdminController::class, 'createAdministrator'])->name('administrators.create');
    Route::patch('/administrators/{user}', [AdminController::class, 'updateAdministrator'])->name('administrators.update');
    Route::delete('/administrators/{user}', [AdminController::class, 'deleteAdministrator'])->name('administrators.delete');
    Route::get('/customers', [AdminController::class, 'customers'])->name('customers');
    Route::get('/enquiries', [AdminEnquiryController::class, 'index'])->name('enquiries');
    Route::get('/enquiries/{enquiry}', [AdminEnquiryController::class, 'show'])->name('enquiries.show');
    Route::patch('/enquiries/{enquiry}', [AdminEnquiryController::class, 'update'])->name('enquiries.update');
    Route::post('/enquiries/{enquiry}/retry-sync', [AdminEnquiryController::class, 'retrySync'])->name('enquiries.retry-sync');
    Route::get('/orders', [AdminController::class, 'orders'])->name('orders');
    Route::get('/orders/create', [AdminController::class, 'newOrder'])->name('orders.new');
    Route::get('/orders/{order}/invitation', [AdminController::class, 'editOrderInvitation'])->name('orders.invitation');
    Route::put('/orders/{order}/invitation', [AdminController::class, 'saveOrderInvitation'])->name('orders.invitation.save');
    Route::post('/orders/{order}/invitation/publish-toggle', [AdminController::class, 'toggleOrderInvitationPublish'])->name('orders.invitation.publish-toggle');
    Route::get('/orders/{order}/receipt', [AdminController::class, 'orderReceipt'])->name('orders.receipt');
    Route::get('/orders/{order}', [AdminController::class, 'showOrder'])->name('orders.show');
    Route::post('/orders', [AdminController::class, 'createOrder'])->name('orders.create');
    Route::patch('/orders/{order}', [AdminController::class, 'updateOrder'])->name('orders.update');
    Route::get('/invitations', [AdminController::class, 'invitations'])->name('invitations');
    Route::get('/invitations/create', [AdminController::class, 'newInvitation'])->name('invitations.create');
    Route::post('/invitations', [AdminController::class, 'saveInvitation'])->name('invitations.save');
    Route::delete('/invitations/{invitation}', [AdminController::class, 'deleteInvitation'])->name('invitations.delete');
    Route::get('/plans', [AdminController::class, 'plans'])->name('plans');
    Route::patch('/plans/{plan}', [AdminController::class, 'savePlan'])->name('plans.update');
    Route::get('/settings', [AdminController::class, 'settings'])->name('settings');
    Route::put('/settings', [AdminController::class, 'saveSettings'])->name('settings.save');
});

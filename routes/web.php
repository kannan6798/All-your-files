<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\HostApplicationController;
use App\Http\Controllers\HostAdminAuthController;
use App\Http\Controllers\User\UserPortalController;


/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

// Show the reset password form (token and email via query)
Route::get('/admin/reset-password-form', [AdminController::class, 'showResetForm'])
    ->name('admin.reset-password-form');

// Handle form submission
Route::post('/admin/reset-password-submit', [AdminController::class, 'submitNewPassword'])
    ->name('admin.reset-password-submit');


Route::get('/host-admin/reset-password-form', [HostAdminAuthController::class, 'showResetForm'])
    ->name('host-admin.reset-password-form');

// Handle form submission
Route::post('/host-admin/reset-password-submit', [HostAdminAuthController::class, 'submitNewPassword'])
    ->name('host-admin.reset-password-submit');

// Show the reset password form (token and email via query)
Route::get('/user/reset-password-form', [UserPortalController::class, 'showResetForm'])
    ->name('user.reset-password-form');

// Handle form submission
Route::post('/user/reset-password-submit', [UserPortalController::class, 'submitNewPassword'])
    ->name('user.reset-password-submit');




Route::get('{any}', function () {
    return view('app');
})->where('any', '.*');


<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HostApplicationController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\BusinessTypeMappingController;
use App\Http\Controllers\TeamMemberController;
use App\Http\Controllers\ProcedureController;
use App\Http\Controllers\SubProcedureController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\HostAdminAuthController;
use App\Http\Controllers\User\UserPortalController;


/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});



Route::prefix('admin')->name('admin.')->group(function () {
    Route::post('login', [AdminController::class, 'login'])->name('login');
    
     Route::post('reset-password', [AdminController::class, 'resetPassword']); // email trigger
  //  Route::get('reset-password-form', [AdminController::class, 'showResetForm']); // form page
    Route::post('reset-password-submit', [AdminController::class, 'submitNewPassword']); // form submission

    Route::middleware(['auth:sanctum', \App\Http\Middleware\EnsureAdmin::class])->group(function () {
        Route::get('profile', [AdminController::class, 'getProfile']);
        Route::post('profile/update', [AdminController::class, 'updateProfile']);
        Route::get('check-session', [AdminController::class, 'checkSession']);
        Route::post('credentials', [AdminController::class, 'updateCredentials']);
    });
});



Route::prefix('host-admin')->name('host-admin.')->group(function () {
    // Public routes (no auth required)
    Route::post('login', [HostAdminAuthController::class, 'login'])->name('login');
    Route::post('reset-password', [HostAdminAuthController::class, 'resetPassword']);
    //  Route::get('reset-password-form', [HostAdminAuthController::class, 'showResetForm']); // form page
    Route::post('reset-password-submit', [HostAdminAuthController::class, 'submitNewPassword']); // form submission

    // Protected routes (require sanctum + host-admin middleware)
    Route::middleware(['auth:sanctum', 'verify.host.admin'])->group(function () {
        Route::get('profile', [HostAdminAuthController::class, 'getProfile'])->name('profile');
        Route::post('profile/update', [HostAdminAuthController::class, 'updateProfile'])->name('profile.update');
        Route::get('host-check-session', [HostAdminAuthController::class, 'hostCheckSession'])->name('check-session');
        Route::post('credentials', [HostAdminAuthController::class, 'updateCredentials'])->name('credentials');
    });
});




Route::post('/host-admin/profile', [HostAdminAuthController::class, 'updateProfile']);
Route::get('/host-admin/profile', [HostAdminAuthController::class, 'getProfile']);

Route::middleware(['auth:sanctum', \App\Http\Middleware\EnsureAdmin::class])->group(function () {
    Route::get('/hosts', [HostApplicationController::class, 'index']);
    Route::post('/hosts', [HostApplicationController::class, 'store']);
    Route::get('/hosts/{id}', [HostApplicationController::class, 'show']);
    Route::put('/hosts/{id}', [HostApplicationController::class, 'update']);
    Route::delete('/hosts/{id}', [HostApplicationController::class, 'destroy']);
});


Route::middleware('auth:sanctum', 'verify.host.admin')->group(function () {
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    Route::post('/subcategories', [CategoryController::class, 'storeSub']);
    Route::put('/subcategories/{id}', [CategoryController::class, 'updateSub']);
    Route::delete('/subcategories/{id}', [CategoryController::class, 'deleteSub']);

    Route::post('/users', [UserController::class, 'store']);
    Route::get('/users', [UserController::class, 'index']);
    Route::put('/users/{user}', [UserController::class, 'update']);

    Route::post('/documents/upload', [DocumentController::class, 'upload']);
    Route::delete('/documents/{id}', [DocumentController::class, 'destroy']);
    Route::put('/documents/{document}/status', [DocumentController::class, 'updateStatus']);
    Route::get('/documents/download/{document}', [DocumentController::class, 'download']);
    Route::delete('/users/{user}', [UserController::class, 'destroy']);


    Route::get('/business-types', [BusinessTypeMappingController::class, 'index']);
    Route::post('/business-types', [BusinessTypeMappingController::class, 'store']);
    Route::put('/business-types/{id}', [BusinessTypeMappingController::class, 'update']);
    Route::delete('/business-types/{id}', [BusinessTypeMappingController::class, 'destroy']);

    Route::get('/team-members', [TeamMemberController::class, 'index']);
    Route::post('/team-members', [TeamMemberController::class, 'store']);
    Route::delete('/team-members/{id}', [TeamMemberController::class, 'destroy']);
    Route::get('/team-leader', [TeamMemberController::class, 'getTeamLeader']);

    Route::get('/procedures', [ProcedureController::class, 'index']);
    Route::post('/procedures', [ProcedureController::class, 'store']);
    Route::put('/procedures/{id}', [ProcedureController::class, 'update']);
    Route::put('/procedures/{id}/sign-off', [ProcedureController::class, 'signOff']);
    Route::put('/procedures/{id}/lock', [ProcedureController::class, 'lock']);

    Route::get('/sub-procedures', [SubProcedureController::class, 'index']);
    Route::post('/sub-procedures', [SubProcedureController::class, 'store']);
    Route::put('/sub-procedures/{id}', [SubProcedureController::class, 'update']);
    Route::put('/sub-procedures/{id}/sign', [SubProcedureController::class, 'sign']);
    Route::put('/sub-procedures/{id}/files', [SubProcedureController::class, 'addFile']);
});


Route::prefix('user')->name('user.')->group(function () {
     Route::post('login', [UserPortalController::class, 'login'])->name('login');
     Route::post('reset-password', [UserPortalController::class, 'resetPassword']);
  //  Route::get('reset-password-form', [UserPortalController::class, 'showResetForm']); // form page
    Route::post('reset-password-submit', [UserPortalController::class, 'submitNewPassword']); // form submission

      Route::middleware(['auth:sanctum', 'verify.user'])->group(function () {
        Route::get('check-session', [UserPortalController::class, 'checkSession']);
    });
});

<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HostApplicationController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\BusinessTypeMappingController;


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

Route::get('/hosts', [HostApplicationController::class, 'index']);       // List
Route::post('/hosts', [HostApplicationController::class, 'store']);      // Create
Route::get('/hosts/{id}', [HostApplicationController::class, 'show']);    // Show
Route::put('/hosts/{id}', [HostApplicationController::class, 'update']);  // Update
Route::delete('/hosts/{id}', [HostApplicationController::class, 'destroy']); // Delete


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


<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TerrainController;
use App\Http\Controllers\Api\ReservationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/terrains', [TerrainController::class, 'index']);
Route::get('/terrains/{id}', [TerrainController::class, 'show']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Reservations
    Route::get('/reservations', [ReservationController::class, 'index']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::put('/reservations/{id}', [ReservationController::class, 'update']);

    // Admin only routes for Terrains
    Route::post('/terrains', [TerrainController::class, 'store']);
    Route::put('/terrains/{id}', [TerrainController::class, 'update']);
    Route::delete('/terrains/{id}', [TerrainController::class, 'destroy']);
});

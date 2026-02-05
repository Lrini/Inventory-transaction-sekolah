<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\LevelController;
use App\Http\Controllers\Api\ItemController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// =============================================================
// 1. PUBLIC ROUTES (Tanpa Middleware / Tanpa Login)
// Halaman index.html mengambil data dari rute-rute di bawah ini
// =============================================================

Route::post('/login', [AuthController::class, 'login']);

// Rute untuk Transaksi di index.html
Route::get('/items', [ItemController::class, 'index']);      // Menampilkan dropdown barang
Route::get('/levels', [LevelController::class, 'index']);    // Menampilkan dropdown level tujuan
Route::post('/transactions', [TransactionController::class, 'store']); // Mengirim transaksi
Route::get('/transactions/{id}/receipt', [TransactionController::class, 'receipt']); // Cetak struk


// =============================================================
// 2. PROTECTED ROUTES (Hanya untuk Admin / Harus Login)
// Menggunakan middleware auth:sanctum
// =============================================================

Route::middleware(['auth:sanctum'])->group(function () {
    
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Categories (CRUD Lengkap)
    Route::apiResource('categories', CategoryController::class);

    // Levels (CRUD Lengkap - Kecuali index karena sudah ada di public)
    Route::apiResource('levels', LevelController::class)->except(['index']);

    // Items (Fungsi Management Barang)
    Route::post('/items', [ItemController::class, 'store']);
    Route::get('/items/{id}', [ItemController::class, 'show']);
    Route::put('/items/{id}', [ItemController::class, 'update']);
    Route::delete('/items/{id}', [ItemController::class, 'destroy']);

    // Transactions History
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::get('/transactions/{id}', [TransactionController::class, 'show']);

    // Reports
    Route::get('/reports/daily', [ReportController::class, 'daily']);
    Route::get('/reports/monthly', [ReportController::class, 'monthly']);
    Route::get('/reports/yearly', [ReportController::class, 'yearly']);
    Route::get('/reports/range', [ReportController::class, 'range']);

    // Dashboard
    Route::get('/dashboard/chart', [DashboardController::class, 'chart']);
    Route::get('/dashboard/stats', [DashboardController::class, 'stats']);
});
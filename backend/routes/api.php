<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BusController;
use App\Http\Controllers\Api\RouteController;
use App\Http\Controllers\Api\TripController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CancellationController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\PaymentController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login',    [AuthController::class, 'login']);

// Public trip search
Route::get('/trips/search', [TripController::class, 'search']);
Route::get('/trips/{trip}/seats', [TripController::class, 'seats']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me',      [AuthController::class, 'me']);

    // Buses (Admin & Super Admin)
    Route::middleware('role:admin,super_admin')->group(function () {
        Route::apiResource('buses', BusController::class);
        Route::apiResource('routes', RouteController::class);
        Route::apiResource('trips', TripController::class)->except(['show']);
        Route::patch('/trips/{trip}/gps', [TripController::class, 'updateGps']);

        // Expenses
        Route::get('/trips/{trip}/expenses',    [ExpenseController::class, 'index']);
        Route::post('/trips/{trip}/expenses',   [ExpenseController::class, 'store']);
        Route::delete('/expenses/{expense}',    [ExpenseController::class, 'destroy']);

        // Cancellation approval
        Route::get('/cancellations',                          [CancellationController::class, 'index']);
        Route::patch('/cancellations/{cancellation}/approve', [CancellationController::class, 'approve']);
        Route::patch('/cancellations/{cancellation}/reject',  [CancellationController::class, 'reject']);

        // Reports
        Route::get('/reports/dashboard',        [ReportController::class, 'dashboard']);
        Route::get('/reports/revenue',           [ReportController::class, 'revenue']);
        Route::get('/reports/trip-profitability',[ReportController::class, 'tripProfitability']);
    });

    // Super Admin only
    Route::middleware('role:super_admin')->group(function () {
        Route::apiResource('users', UserController::class);
    });

    // Trips - public view for all auth
    Route::get('/trips',          [TripController::class, 'index'])->name('trips.index.public');
    Route::get('/trips/{trip}',   [TripController::class, 'show'])->name('trips.show.public');
    Route::get('/buses/all',      [BusController::class,  'all']);
    Route::get('/routes/all',     [RouteController::class, 'all']);

    // Tickets
    Route::get('/tickets',            [TicketController::class, 'index']);
    Route::post('/tickets',           [TicketController::class, 'store']);
    Route::post('/tickets/lock-seats',[TicketController::class, 'lockSeats']);
    Route::get('/tickets/my',         [TicketController::class, 'myTickets']);
    Route::get('/tickets/{ticket}',   [TicketController::class, 'show']);

    // QR Scan (Receptionist)
    Route::post('/tickets/scan', [TicketController::class, 'scanQr']);

    // Cancellation requests (passengers & receptionists)
    Route::post('/cancellations', [CancellationController::class, 'store']);

    // Payments
    Route::post('/payments/bkash/initiate', [PaymentController::class, 'initiateBkash']);
    Route::post('/payments/bkash/verify',   [PaymentController::class, 'verifyBkash']);
    Route::post('/payments/card',           [PaymentController::class, 'processCard']);
});

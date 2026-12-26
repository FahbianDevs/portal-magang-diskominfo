<?php

use App\Http\Controllers\Api\AcceptanceLetterController;
use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\CompletionCertificateController;
use App\Http\Controllers\Api\CompletionController;
use App\Http\Controllers\Api\DivisionController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\LandingPageController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProgressDocumentationController;
use App\Http\Controllers\Api\QuotaController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {

    Route::post(
        'register',
        [AuthController::class, 'register']
    )->middleware('throttle:10,1');

    Route::post(
        'login',
        [AuthController::class, 'login']
    )->middleware('throttle:10,1');

    Route::post(
        'verify-otp',
        [AuthController::class, 'verifyOtp']
    )->middleware('throttle:10,1');

    Route::post(
        'resend-otp',
        [AuthController::class, 'resendOtp']
    )->middleware('throttle:5,1');

    Route::post(
        'forgot-password',
        [AuthController::class, 'forgotPassword']
    )->middleware('throttle:5,1');

    Route::post(
        'verify-reset-otp',
        [AuthController::class, 'verifyResetOtp']
    )->middleware('throttle:10,1');

    Route::post(
        'reset-password',
        [AuthController::class, 'resetPassword']
    )->middleware('throttle:5,1');
});

Route::get(
    'divisions/quotas',
    [DivisionController::class, 'quotas']
);

Route::get(
    'divisions',
    [DivisionController::class, 'index']
);

Route::get(
    'landing-page',
    [LandingPageController::class, 'index']
);

Route::middleware('auth:sanctum')->group(function () {

    Route::prefix('auth')->group(function () {

        Route::post(
            'logout',
            [AuthController::class, 'logout']
        );

        Route::get(
            'me',
            [AuthController::class, 'me']
        );

        Route::put(
            'profile',
            [AuthController::class, 'updateProfile']
        );
    });

    Route::get(
        'applications',
        [ApplicationController::class, 'index']
    );

    Route::post(
        'applications',
        [ApplicationController::class, 'store']
    );

    Route::get(
        'applications/{id}',
        [ApplicationController::class, 'show']
    );

    Route::post(
        'applications/{id}/resubmit',
        [ApplicationController::class, 'resubmit']
    );

    Route::put(
        'applications/{id}/cancel',
        [ApplicationController::class, 'cancel']
    );

    Route::post(
        'applications/{id}/completion-requests',
        [CompletionController::class, 'submit']
    );

    Route::get(
        'applications/{id}/completion-certificate/download',
        [CompletionCertificateController::class, 'download']
    );

    // ======================================================================
    // ACCEPTANCE LETTER
    // Applicant & Admin download
    // ======================================================================

    Route::get(
        'applications/{id}/acceptance-letter/download',
        [AcceptanceLetterController::class, 'download']
    );

    // ======================================================================
    // PROGRESS DOCUMENTATION - APPLICANT
    // ======================================================================

    Route::get(
        'applications/{applicationId}/progress',
        [ProgressDocumentationController::class, 'index']
    );

    Route::post(
        'applications/{applicationId}/progress',
        [ProgressDocumentationController::class, 'store']
    );

    Route::put(
        'progress/{id}',
        [ProgressDocumentationController::class, 'update']
    );

    Route::delete(
        'progress/{id}',
        [ProgressDocumentationController::class, 'destroy']
    );

    // ======================================================================
    // DOCUMENTS
    // ======================================================================

    Route::post(
        'documents/upload',
        [DocumentController::class, 'upload']
    );

    Route::get(
        'documents/{id}/download',
        [DocumentController::class, 'download']
    );

    // ======================================================================
    // NOTIFICATIONS
    // ======================================================================

    Route::get(
        'notifications',
        [NotificationController::class, 'index']
    );

    Route::patch(
        'notifications/{id}/read',
        [NotificationController::class, 'markAsRead']
    );

    Route::post(
        'notifications/read-all',
        [NotificationController::class, 'markAllAsRead']
    );

    // ======================================================================
    // ADMIN ROUTES
    // ======================================================================

    Route::middleware('role:admin')->group(function () {

        // ==================================================================
        // DASHBOARD
        // ==================================================================

        Route::get(
            'dashboard/stats',
            [DashboardController::class, 'stats']
        );

        Route::get(
            'dashboard/charts',
            [DashboardController::class, 'charts']
        );

        // ==================================================================
        // APPLICATION MANAGEMENT
        // ==================================================================

        Route::patch(
            'applications/{id}/status',
            [ApplicationController::class, 'updateStatus']
        );

        Route::get(
            'admin/completion-settings',
            [CompletionController::class, 'settings']
        );

        Route::put(
            'admin/completion-settings',
            [CompletionController::class, 'updateSettings']
        );

        Route::patch(
            'applications/{id}/completion-policy',
            [CompletionController::class, 'updateApplicationPolicy']
        );

        Route::patch(
            'applications/{id}/completion',
            [CompletionController::class, 'completeManually']
        );

        Route::patch(
            'applications/{id}/completion-requests/{requestId}',
            [CompletionController::class, 'review']
        );

        Route::get(
            'applications/{id}/completion-requests/{requestId}/report',
            [CompletionController::class, 'downloadReport']
        );

        Route::post(
            'applications/{id}/completion-certificate',
            [CompletionCertificateController::class, 'generate']
        );

        // ==================================================================
        // DIVISION MANAGEMENT
        // ==================================================================

        Route::post(
            'divisions',
            [DivisionController::class, 'store']
        );

        Route::get(
            'divisions/{id}',
            [DivisionController::class, 'show']
        );

        Route::put(
            'divisions/{id}',
            [DivisionController::class, 'update']
        );

        Route::delete(
            'divisions/{id}',
            [DivisionController::class, 'destroy']
        );

        // ==================================================================
        // QUOTA MANAGEMENT
        // ==================================================================

        Route::get(
            'quotas',
            [QuotaController::class, 'index']
        );

        Route::patch(
            'quotas/{id}',
            [QuotaController::class, 'update']
        );

        // ==================================================================
        // USER MANAGEMENT
        // ==================================================================

        Route::get(
            'users',
            [UserController::class, 'index']
        );

        Route::get(
            'users/{id}',
            [UserController::class, 'show']
        );

        Route::post(
            'users',
            [UserController::class, 'store']
        );

        Route::delete(
            'users/{id}',
            [UserController::class, 'destroy']
        );

        // ==================================================================
        // ACCEPTANCE LETTER
        // ==================================================================

        Route::post(
            'applications/{id}/acceptance-letter',
            [AcceptanceLetterController::class, 'generate']
        );

        Route::get(
            'applications/{id}/acceptance-letter',
            [AcceptanceLetterController::class, 'show']
        );

        // ==================================================================
        // ADMIN PROGRESS DOCUMENTATION
        // ==================================================================

        Route::get(
            'admin/progress',
            [ProgressDocumentationController::class, 'adminIndex']
        );

        Route::put(
            'admin/progress/{id}/status',
            [ProgressDocumentationController::class, 'updateStatus']
        );

        // ==================================================================
        // LANDING PAGE CMS
        // ==================================================================

        Route::get(
            'admin/landing-page',
            [LandingPageController::class, 'adminIndex']
        );

        Route::put(
            'admin/landing-page',
            [LandingPageController::class, 'updateAll']
        );

        Route::put(
            'admin/landing-page/{key}',
            [LandingPageController::class, 'update']
        );

        Route::patch(
            'admin/landing-page/{key}/toggle',
            [LandingPageController::class, 'toggle']
        );

        Route::post(
            'admin/landing-page/upload-image',
            [LandingPageController::class, 'uploadImage']
        );

        // ==================================================================
        // ACTIVITY LOGS
        // ==================================================================

        Route::get(
            'activity-logs',
            [ActivityLogController::class, 'index']
        );
    });
});

// ==========================================================================
// SIGNED DOCUMENT PREVIEW
// ==========================================================================

Route::get(
    'documents/{document}/preview',
    [DocumentController::class, 'preview']
)
    ->name('documents.preview');

<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\V1\Auth\AuthController;
use App\Http\Controllers\API\V1\Doctor\DoctorController;
use App\Http\Controllers\API\V1\Patient\PatientController;
use App\Http\Controllers\API\V1\Admin\AdminDashboardController;
use App\Http\Controllers\API\V1\Admin\AdminOrderController;
use App\Http\Controllers\API\V1\Admin\DoctorApprovalController;
use App\Http\Controllers\API\V1\Admin\AdminMedicineController;
use App\Http\Controllers\API\V1\Appointment\AppointmentController;
use App\Http\Controllers\API\V1\Prescription\PrescriptionController;
use App\Http\Controllers\API\V1\Medicine\MedicineController;
use App\Http\Controllers\API\V1\Pharmacy\PharmacyOrderController;
use App\Http\Controllers\API\V1\Cart\CartController;
use App\Http\Controllers\API\V1\Order\OrderController;
use App\Http\Controllers\API\V1\Patient\HealthRecordController;
use App\Http\Controllers\API\V1\Doctor\DoctorPatientController;
use App\Http\Controllers\API\V1\Call\DailyCallController;
use App\Http\Controllers\API\V1\Feedback\FeedbackController;
use App\Http\Controllers\API\V1\DrugInteractionController;
use App\Http\Controllers\API\V1\Payment\PaymentController;

Route::prefix('v1')->middleware(['throttle:api'])->group(function () {

    Route::middleware(['throttle:auth'])->group(function () {
        Route::post('/auth/firebase', [AuthController::class, 'firebaseLogin']);
    });

    Route::prefix('medicines')->middleware(['throttle:medicines'])->group(function () {
        Route::get('/catalog', [MedicineController::class, 'catalog']);
        Route::get('/search', [MedicineController::class, 'search']);
        Route::get('/stats', [MedicineController::class, 'stats']);
        Route::get('/classes', [MedicineController::class, 'drugClasses']);
        Route::get('/by-class', [MedicineController::class, 'byDrugClass']);
        Route::get('/brands/{id}', [MedicineController::class, 'showBrand']);
        Route::get('/generics/{id}', [MedicineController::class, 'showGeneric']);
        Route::match(['get', 'post'], '/interactions', [MedicineController::class, 'getInteractions']);
        Route::post('/validate-prescription', [MedicineController::class, 'validatePrescription']);
    });

    Route::get('/doctors', [DoctorController::class, 'index']);
    Route::get('/doctors/{id}/slots', [DoctorController::class, 'getAvailableSlots']);
    Route::get('/doctors/{id}/reviews', [FeedbackController::class, 'doctorReviews']);
    Route::post('/feedback/platform', [FeedbackController::class, 'submitPlatformFeedback']);

    Route::match(['get', 'post'], '/payment/success', [PaymentController::class, 'success']);
    Route::match(['get', 'post'], '/payment/fail', [PaymentController::class, 'fail']);
    Route::match(['get', 'post'], '/payment/cancel', [PaymentController::class, 'cancel']);

    Route::middleware(['auth:sanctum'])->group(function () {

        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::post('/auth/set-role', [AuthController::class, 'setRole']);
        Route::post('/auth/register-doctor', [AuthController::class, 'registerDoctor']);

        Route::prefix('cart')->group(function () {
            Route::get('/', [CartController::class, 'show']);
            Route::post('/items', [CartController::class, 'addItem']);
            Route::patch('/items/{id}', [CartController::class, 'updateItem']);
            Route::delete('/items/{id}', [CartController::class, 'removeItem']);
            Route::delete('/', [CartController::class, 'clear']);
        });

        Route::prefix('orders')->group(function () {
            Route::get('/', [OrderController::class, 'index']);
            Route::post('/', [OrderController::class, 'store']);
            Route::get('/{id}', [OrderController::class, 'show']);
            Route::post('/{id}/apply-prescription', [OrderController::class, 'applyPrescription']);
            Route::post('/{id}/confirm', [OrderController::class, 'confirmDoctorOrder'])->middleware(['role:doctor']);
        });

        Route::prefix('patients')->middleware(['role:patient'])->group(function () {
            Route::get('/profile', [PatientController::class, 'getProfile']);
            Route::post('/profile', [PatientController::class, 'saveProfile']);
            Route::get('/prescriptions', [PatientController::class, 'getPrescriptions']);
        });

        Route::prefix('payment')->middleware(['role:patient'])->group(function () {
            Route::post('/initiate-appointment', [PaymentController::class, 'initiateAppointment']);
            Route::post('/initiate-order', [PaymentController::class, 'initiateOrder']);
        });

        Route::prefix('patient')->middleware(['role:patient'])->group(function () {
            Route::get('/dashboard', [PatientController::class, 'getDashboard']);
            Route::get('/health-records', [HealthRecordController::class, 'index']);
            Route::post('/health-records', [HealthRecordController::class, 'store']);
            Route::delete('/health-records/{id}', [HealthRecordController::class, 'destroy']);
            Route::post('/vitals', [HealthRecordController::class, 'storeVitals']);
            Route::get('/vitals/history', [HealthRecordController::class, 'vitalsHistory']);
        });

        Route::prefix('doctors')->middleware(['role:doctor'])->group(function () {
            Route::get('/profile', [DoctorController::class, 'getProfile']);
            Route::post('/profile', [DoctorController::class, 'saveProfile']);
            Route::patch('/consultation-fee', [DoctorController::class, 'updateConsultationFee']);
            Route::patch('/toggle-online', [DoctorController::class, 'toggleOnline']);
            Route::get('/earnings', [DoctorController::class, 'getEarnings']);
        });

        Route::prefix('doctor')->middleware(['role:doctor'])->group(function () {
            Route::get('/dashboard/stats', [DoctorController::class, 'getDashboardStats']);
            Route::get('/queue', [DoctorController::class, 'getWaitingQueue']);
            Route::post('/availability', [DoctorController::class, 'updateAvailability']);
            Route::get('/patients/{patientId}/health-records', [DoctorPatientController::class, 'healthRecords']);
            Route::get('/patients/{patientId}/vitals', [DoctorPatientController::class, 'vitals']);
        });

        Route::get('/drug-interactions/check', [DrugInteractionController::class, 'check'])
            ->middleware(['role:doctor']);

        Route::get('/appointments', [AppointmentController::class, 'index'])->middleware(['role:patient']);
        Route::get('/appointments/upcoming', [AppointmentController::class, 'upcoming'])->middleware(['role:patient']);
        Route::post('/appointments', [AppointmentController::class, 'store'])->middleware(['role:patient']);
        Route::post('/appointments/{id}/cancel', [AppointmentController::class, 'cancel']);
        Route::post('/appointments/{id}/complete', [AppointmentController::class, 'complete'])->middleware(['role:doctor']);
        Route::post('/appointments/{id}/review', [FeedbackController::class, 'submitDoctorReview'])->middleware(['role:patient']);
        Route::get('/appointments/{id}/join', [AppointmentController::class, 'joinConsultation'])->middleware(['role:patient']);

        Route::post('/calls/create-room', [DailyCallController::class, 'createRoom'])->middleware(['role:doctor']);
        Route::post('/calls/join-room', [DailyCallController::class, 'joinRoom'])->middleware(['role:patient']);
        Route::post('/calls/end-room', [DailyCallController::class, 'endRoom']);

        Route::post('/prescriptions', [PrescriptionController::class, 'store'])->middleware(['role:doctor']);
        Route::get('/prescriptions/{id}/download', [PrescriptionController::class, 'downloadPDF'])->name('prescriptions.download');

        // Legacy pharmacy routes (backward compatibility)
        Route::prefix('pharmacy')->group(function () {
            Route::get('/orders', [PharmacyOrderController::class, 'index']);
            Route::post('/orders', [PharmacyOrderController::class, 'store'])->middleware(['role:patient']);
            Route::post('/orders/{id}/approve-emergency', [PharmacyOrderController::class, 'approveEmergency'])->middleware(['role:doctor']);
            Route::post('/orders/{id}/reject', [PharmacyOrderController::class, 'reject'])->middleware(['role:doctor']);
        });

        Route::prefix('admin')->middleware(['role:admin'])->group(function () {
            Route::get('/dashboard/stats', [AdminDashboardController::class, 'stats']);
            Route::get('/reports', [AdminDashboardController::class, 'reports']);
            Route::get('/doctors', [DoctorApprovalController::class, 'listAll']);
            Route::get('/doctors/pending', [DoctorApprovalController::class, 'listPending']);
            Route::post('/doctors/{id}/approve', [DoctorApprovalController::class, 'approve']);
            Route::post('/doctors/{id}/reject', [DoctorApprovalController::class, 'reject']);
            Route::delete('/doctors/{id}', [DoctorApprovalController::class, 'destroy']);
            Route::get('/medicines', [AdminMedicineController::class, 'index']);
            Route::post('/medicines', [AdminMedicineController::class, 'store']);
            Route::put('/medicines/{id}', [AdminMedicineController::class, 'update']);
            Route::delete('/medicines/{id}', [AdminMedicineController::class, 'destroy']);
            Route::get('/orders', [AdminOrderController::class, 'index']);
            Route::patch('/orders/{id}/approve', [AdminOrderController::class, 'approve']);
            Route::patch('/orders/{id}/reject', [AdminOrderController::class, 'reject']);
        });
    });
});

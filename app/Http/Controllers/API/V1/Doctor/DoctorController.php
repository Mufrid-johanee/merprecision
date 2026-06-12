<?php

namespace App\Http\Controllers\API\V1\Doctor;

use App\Http\Controllers\Controller;
use App\Services\DoctorService;
use App\Services\DoctorProfileService;
use App\Helpers\ApiResponse;
use App\Models\DoctorProfile;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;

class DoctorController extends Controller
{
    public function __construct(
        protected DoctorService $doctorService,
        protected DoctorProfileService $doctorProfileService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['specialty', 'fee_max', 'is_online']);
        if ($request->has('is_online')) {
            $filters['is_online'] = filter_var($request->is_online, FILTER_VALIDATE_BOOLEAN);
        }
        $doctors = $this->doctorService->searchDoctors($filters);

        return ApiResponse::success($doctors, 'Doctors retrieved.');
    }

    public function getProfile(Request $request): JsonResponse
    {
        $profile = $this->doctorProfileService->getProfile($request->user());

        return ApiResponse::success([
            'profile' => $profile,
            'has_profile' => $profile !== null,
            'status' => $profile['status'] ?? null,
        ], 'Doctor profile retrieved.');
    }

    public function saveProfile(Request $request): JsonResponse
    {
        $doctorId = $request->user()->doctor?->id;

        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'dob' => 'required|date|before:today',
            'gender' => 'required|in:male,female,other',
            'bmdc_number' => [
                'required',
                'string',
                'regex:/^[A-Z]-\d{5}$/',
                Rule::unique('doctors', 'bmdc_number')->ignore($doctorId),
            ],
            'degree' => 'required|in:MBBS,BDS,FCPS,MD,MS',
            'medical_college' => 'required|string|max:150',
            'passing_year' => 'required|integer|min:1972|max:' . date('Y'),
            'years_of_experience' => 'required|integer|min:0|max:60',
            'specialty' => 'required|string|max:100',
            'consultation_types' => 'required|array|min:1',
            'consultation_types.*' => 'in:video,audio,chat',
            'languages' => 'required|array|min:1',
            'languages.*' => 'in:Bengali,English,Chittagonian,Sylheti',
            'consultation_fee' => 'required|numeric|min:100',
            'available_days' => 'required|array|min:1',
            'available_days.*' => 'in:Sat,Sun,Mon,Tue,Wed,Thu,Fri',
            'schedule_start_time' => 'required|date_format:H:i',
            'schedule_end_time' => 'required|date_format:H:i|after:schedule_start_time',
            'bmdc_certificate' => 'required|file|mimes:pdf,jpg,jpeg,png|max:5120',
        ]);

        $profile = $this->doctorProfileService->saveProfile(
            $request->user(),
            $validated,
            $request->file('bmdc_certificate')
        );

        return ApiResponse::success([
            'profile' => $profile,
            'status' => 'pending',
        ], 'Doctor profile submitted for admin approval.', 201);
    }

    public function updateConsultationFee(Request $request): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        $validated = $request->validate([
            'consultation_fee' => 'required|numeric|min:100|max:50000',
        ]);

        $fee = (float) $validated['consultation_fee'];

        $doctor->update(['consultation_fee' => $fee]);
        DoctorProfile::updateOrCreate(
            ['doctor_id' => $doctor->id],
            ['consultation_fee' => $fee]
        );

        return ApiResponse::success([
            'consultation_fee' => $fee,
        ], 'Consultation fee updated.');
    }

    public function toggleOnline(Request $request): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        try {
            $result = $this->doctorProfileService->toggleOnline($doctor);
            return ApiResponse::success($result, 'Online status updated.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function getEarnings(Request $request): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        $earnings = $this->doctorProfileService->getEarnings($doctor->id);

        return ApiResponse::success($earnings, 'Earnings summary retrieved.');
    }

    public function updateAvailability(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'slots' => 'required|array',
            'slots.*.day_of_week' => 'required|integer|between:0,6',
            'slots.*.start_time' => 'required|date_format:H:i',
            'slots.*.end_time' => 'required|date_format:H:i|after:slots.*.start_time',
        ]);

        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        try {
            $this->doctorService->updateAvailability($doctor->id, $validated['slots']);
            return ApiResponse::success([], 'Availability updated.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    public function getAvailableSlots(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'required|date|after_or_equal:today',
        ]);

        $slots = $this->doctorService->getAvailableSlots($id, $validated['date']);

        return ApiResponse::success($slots, 'Available slots retrieved.');
    }

    public function getDashboardStats(Request $request): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        if ($doctor->status !== 'approved') {
            return ApiResponse::error('Your profile is pending admin approval.', [], 403);
        }

        $stats = $this->doctorService->getDashboardStats($doctor->id);

        return ApiResponse::success($stats, 'Dashboard statistics retrieved.');
    }

    public function getWaitingQueue(Request $request): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        if ($doctor->status !== 'approved') {
            return ApiResponse::error('Your profile is pending admin approval.', [], 403);
        }

        $queue = $this->doctorService->getWaitingQueue($doctor->id);

        return ApiResponse::success($queue, 'Waiting queue retrieved.');
    }
}

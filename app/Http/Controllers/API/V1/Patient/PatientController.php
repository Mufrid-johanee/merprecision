<?php

namespace App\Http\Controllers\API\V1\Patient;

use App\Http\Controllers\Controller;
use App\Services\PatientService;
use App\Services\PatientProfileService;
use App\Helpers\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PatientController extends Controller
{
    public function __construct(
        protected PatientService $patientService,
        protected PatientProfileService $patientProfileService
    ) {}

    public function getProfile(Request $request): JsonResponse
    {
        $profile = $this->patientProfileService->getProfile($request->user());
        if (!$profile) {
            return ApiResponse::success([
                'profile' => null,
                'profile_completed' => false,
            ], 'Profile not found.');
        }

        return ApiResponse::success([
            'profile' => $profile,
            'profile_completed' => (bool) $profile['profile_completed'],
        ], 'Patient profile retrieved.');
    }

    public function saveProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'dob' => 'required|date|before:today',
            'gender' => 'required|in:male,female,other',
            'blood_group' => 'nullable|in:A+,A-,B+,B-,AB+,AB-,O+,O-',
            'division' => 'required|string|max:80',
            'district' => 'required|string|max:50',
            'upazila' => 'required|string|max:50',
            'village' => 'required|string|max:120',
        ]);

        $profile = $this->patientProfileService->saveProfile($request->user(), $validated);

        return ApiResponse::success([
            'profile' => $profile,
            'profile_completed' => true,
        ], 'Patient profile saved.', 201);
    }

    public function getPrescriptions(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $search = $request->query('search');
        $list = $this->patientProfileService->listPrescriptions($patient->id, $search);

        return ApiResponse::success($list, 'Prescriptions retrieved.');
    }

    public function getDashboard(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found. Complete your profile first.', [], 403);
        }

        if (!$patient->isProfileComplete()) {
            return ApiResponse::error('Please complete your profile first.', [], 403);
        }

        try {
            $data = $this->patientService->getDashboard($patient->id);
            return ApiResponse::success($data, 'Patient dashboard loaded.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}

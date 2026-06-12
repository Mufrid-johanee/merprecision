<?php

namespace App\Http\Controllers\API\V1\Doctor;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\HealthRecordService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DoctorPatientController extends Controller
{
    public function __construct(
        protected HealthRecordService $healthService
    ) {}

    public function healthRecords(Request $request, int $patientId): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        if (!$this->healthService->doctorCanAccessPatient($doctor->id, $patientId)) {
            return ApiResponse::error('You do not have access to this patient\'s records.', [], 403);
        }

        return ApiResponse::success(
            $this->healthService->listGroupedForPatient($patientId),
            'Patient health records retrieved.'
        );
    }

    public function vitals(Request $request, int $patientId): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        if (!$this->healthService->doctorCanAccessPatient($doctor->id, $patientId)) {
            return ApiResponse::error('You do not have access to this patient\'s vitals.', [], 403);
        }

        return ApiResponse::success(
            $this->healthService->vitalsHistory($patientId),
            'Patient vitals retrieved.'
        );
    }
}

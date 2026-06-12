<?php

namespace App\Http\Controllers\API\V1\Patient;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\HealthRecordService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HealthRecordController extends Controller
{
    public function __construct(
        protected HealthRecordService $healthService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        return ApiResponse::success(
            $this->healthService->listGroupedForPatient($patient->id),
            'Health records retrieved.'
        );
    }

    public function store(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $validated = $request->validate([
            'record_type' => 'required|in:allergy,chronic_condition,past_surgery,current_medication,vaccination,lab_result',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:5000',
            'recorded_date' => 'nullable|date',
        ]);

        $record = $this->healthService->createRecord($patient->id, $validated);

        return ApiResponse::success($record, 'Health record saved.', 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        try {
            $this->healthService->deleteRecord($patient->id, $id);
            return ApiResponse::success([], 'Health record deleted.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 404);
        }
    }

    public function storeVitals(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $validated = $request->validate([
            'heart_rate' => 'nullable|integer|min:30|max:250',
            'blood_pressure' => 'nullable|string|max:20',
            'glucose_level' => 'nullable|numeric|min:0|max:600',
            'weight_kg' => 'nullable|numeric|min:0|max:500',
            'height_cm' => 'nullable|numeric|min:0|max:300',
            'notes' => 'nullable|string|max:2000',
            'logged_at' => 'nullable|date',
        ]);

        $log = $this->healthService->logVitals($patient->id, $validated);

        return ApiResponse::success($log, 'Vitals logged.', 201);
    }

    public function vitalsHistory(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        return ApiResponse::success(
            $this->healthService->vitalsHistory($patient->id),
            'Vitals history retrieved.'
        );
    }
}

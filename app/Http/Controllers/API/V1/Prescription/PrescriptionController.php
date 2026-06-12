<?php

namespace App\Http\Controllers\API\V1\Prescription;

use App\Http\Controllers\Controller;
use App\Services\PrescriptionService;
use App\Helpers\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PrescriptionController extends Controller
{
    public function __construct(
        protected PrescriptionService $prescriptionService
    ) {}

    /**
     * Store new prescription.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'appointment_id' => 'required|integer|exists:appointments,id',
            'symptoms' => 'required|string',
            'diagnosis' => 'required|string',
            'advice' => 'nullable|string',
            'next_followup' => 'nullable|date|after:today',
            'medicines' => 'nullable|array',
            'medicines.*.medicine_brand_id' => 'required|integer|exists:medicine_brands,id',
            'medicines.*.dosage' => 'required|string',
            'medicines.*.duration' => 'required|string',
            'medicines.*.instructions' => 'nullable|string',
            'medicines.*.frequency' => 'nullable|string',
            'interaction_overrides' => 'nullable|array',
        ]);

        try {
            $prescription = $this->prescriptionService->createPrescription($validated);
            return ApiResponse::success($prescription, 'Prescription created successfully.', 201);
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    /**
     * Yield signed URL.
     */
    public function downloadPDF(int $id): JsonResponse
    {
        try {
            $url = $this->prescriptionService->getShareableLink($id);
            return ApiResponse::success(['url' => $url], 'Download link generated.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}

<?php

namespace App\Http\Controllers\API\V1\Admin;

use App\Http\Controllers\Controller;
use App\Services\DoctorApprovalService;
use App\Helpers\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class DoctorApprovalController extends Controller
{
    public function __construct(
        protected DoctorApprovalService $approvalService
    ) {}

    /**
     * List all pending doctors.
     */
    public function listPending(): JsonResponse
    {
        $doctors = $this->approvalService->listPending();
        return ApiResponse::success($doctors, 'Pending doctor applications.');
    }

    public function listAll(): JsonResponse
    {
        $doctors = $this->approvalService->listAll();
        return ApiResponse::success($doctors, 'All doctor profiles.');
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $this->approvalService->deleteDoctor($id);
            return ApiResponse::success([], 'Doctor profile deleted.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    /**
     * Approve doctor profile.
     */
    public function approve(int $id): JsonResponse
    {
        try {
            $this->approvalService->approveDoctor($id);
            return ApiResponse::success([], 'Doctor application approved successfully.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }

    /**
     * Reject doctor profile.
     */
    public function reject(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:255',
        ]);

        try {
            $this->approvalService->rejectDoctor($id, $validated['reason']);
            return ApiResponse::success([], 'Doctor application rejected.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage());
        }
    }
}

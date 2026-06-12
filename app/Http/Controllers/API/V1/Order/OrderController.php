<?php

namespace App\Http\Controllers\API\V1\Order;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(
        protected OrderService $orderService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        return ApiResponse::success($this->orderService->listForUser($request->user(), $status));
    }

    public function show(Request $request, int $id): JsonResponse
    {
        try {
            return ApiResponse::success($this->orderService->getOrder($request->user(), $id));
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 404);
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'patient_id' => 'nullable|integer|exists:patients,id',
            'prescription_id' => 'nullable|integer|exists:prescriptions,id',
            'discount_percent' => 'nullable|numeric|min:0|max:50',
            'discount_reason' => 'nullable|string|max:500',
            'notes' => 'nullable|string|max:1000',
        ]);

        try {
            $order = $this->orderService->placeOrder($request->user(), $validated);
            return ApiResponse::success($order, 'Order placed successfully.', 201);
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function applyPrescription(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'prescription_id' => 'required|integer|exists:prescriptions,id',
            'discount_percent' => 'nullable|numeric|min:0|max:50',
        ]);

        try {
            $order = $this->orderService->applyPrescription(
                $request->user(),
                $id,
                (int) $validated['prescription_id'],
                (float) ($validated['discount_percent'] ?? 0)
            );
            return ApiResponse::success($order, 'Prescription applied to order.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function confirmDoctorOrder(Request $request, int $id): JsonResponse
    {
        try {
            $order = $this->orderService->confirmDoctorOrder($request->user(), $id);
            return ApiResponse::success($order, 'Order confirmed and submitted for admin approval.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }
}

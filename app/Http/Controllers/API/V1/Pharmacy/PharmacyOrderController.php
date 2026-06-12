<?php

namespace App\Http\Controllers\API\V1\Pharmacy;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Models\PharmacyOrder;
use App\Models\PharmacyOrderItem;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PharmacyOrderController extends Controller
{
    public function __construct(
        protected OrderService $orderService
    ) {}

    public function index(Request $request): JsonResponse
    {
        return ApiResponse::success($this->orderService->listForUser($request->user()));
    }

    /** @deprecated Use POST /orders with cart */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'medicine_name' => 'required|string|max:200',
            'generic_name' => 'nullable|string|max:200',
            'strength' => 'nullable|string|max:50',
            'form' => 'nullable|string|max:50',
            'quantity' => 'nullable|integer|min:1|max:100',
            'notes' => 'nullable|string|max:1000',
            'estimated_price_bdt' => 'nullable|numeric|min:0',
        ]);

        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile required.', [], 422);
        }

        $qty = $validated['quantity'] ?? 1;
        $unitPrice = (float) ($validated['estimated_price_bdt'] ?? 0);
        $subtotal = $unitPrice * $qty;

        $order = PharmacyOrder::create([
            'patient_id' => $patient->id,
            'subtotal_amount' => $subtotal,
            'total_amount' => $subtotal,
            'placed_by' => 'patient',
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        PharmacyOrderItem::create([
            'pharmacy_order_id' => $order->id,
            'medicine_name' => $validated['medicine_name'],
            'generic_name' => $validated['generic_name'] ?? null,
            'strength' => $validated['strength'] ?? null,
            'form' => $validated['form'] ?? null,
            'quantity' => $qty,
            'unit_price_bdt' => $unitPrice,
            'line_total_bdt' => $subtotal,
        ]);

        return ApiResponse::success(
            $this->orderService->getOrder($request->user(), $order->id),
            'Order placed successfully.',
            201
        );
    }

    public function approveEmergency(Request $request, int $id): JsonResponse
    {
        try {
            $order = $this->orderService->confirmDoctorOrder($request->user(), $id);
            return ApiResponse::success($order, 'Order confirmed.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function reject(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate(['reason' => 'nullable|string|max:500']);

        try {
            $order = $this->orderService->rejectOrder($id, $validated['reason'] ?? 'Rejected by doctor');
            return ApiResponse::success($order, 'Order rejected.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }
}

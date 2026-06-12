<?php

namespace App\Http\Controllers\API\V1\Admin;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    public function __construct(
        protected OrderService $orderService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        return ApiResponse::success($this->orderService->listAdminOrders($status));
    }

    public function approve(int $id): JsonResponse
    {
        try {
            $order = $this->orderService->approveOrder($id);
            return ApiResponse::success($order, 'Order approved.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function reject(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'nullable|string|max:500',
        ]);

        try {
            $order = $this->orderService->rejectOrder($id, $validated['reason'] ?? null);
            return ApiResponse::success($order, 'Order rejected.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }
}

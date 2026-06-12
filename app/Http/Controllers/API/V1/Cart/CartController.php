<?php

namespace App\Http\Controllers\API\V1\Cart;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function __construct(
        protected CartService $cartService
    ) {}

    public function show(Request $request): JsonResponse
    {
        return ApiResponse::success($this->cartService->getCart($request->user()));
    }

    public function addItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'medicine_brand_id' => 'required|integer|exists:medicine_brands,id',
            'quantity' => 'nullable|integer|min:1|max:100',
        ]);

        try {
            $cart = $this->cartService->addItem(
                $request->user(),
                (int) $validated['medicine_brand_id'],
                (int) ($validated['quantity'] ?? 1)
            );
            return ApiResponse::success($cart, 'Item added to cart.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function updateItem(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:0|max:100',
        ]);

        try {
            $cart = $this->cartService->updateItem($request->user(), $id, (int) $validated['quantity']);
            return ApiResponse::success($cart, 'Cart updated.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function removeItem(Request $request, int $id): JsonResponse
    {
        try {
            $cart = $this->cartService->removeItem($request->user(), $id);
            return ApiResponse::success($cart, 'Item removed.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function clear(Request $request): JsonResponse
    {
        $cart = $this->cartService->clearCart($request->user());
        return ApiResponse::success($cart, 'Cart cleared.');
    }
}

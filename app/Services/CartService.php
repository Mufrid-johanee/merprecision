<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\MedicineBrand;
use App\Models\User;
use Exception;
use Illuminate\Support\Facades\DB;

class CartService
{
    public function getOrCreateCart(User $user): Cart
    {
        $type = $user->role === 'doctor' ? 'doctor' : 'patient';

        return Cart::firstOrCreate(
            ['user_id' => $user->id, 'user_type' => $type],
            ['user_type' => $type]
        );
    }

    public function getCart(User $user): array
    {
        $cart = $this->getOrCreateCart($user);
        $cart->load(['items.medicineBrand.medicine']);

        return $this->formatCart($cart);
    }

    public function addItem(User $user, int $medicineBrandId, int $quantity = 1): array
    {
        $brand = MedicineBrand::with('medicine')->where('is_available', true)->find($medicineBrandId);
        if (!$brand) {
            throw new Exception('Medicine not found or unavailable.');
        }

        $cart = $this->getOrCreateCart($user);
        $price = (float) ($brand->price_bdt ?? 0);

        $item = CartItem::where('cart_id', $cart->id)
            ->where('medicine_brand_id', $medicineBrandId)
            ->first();

        if ($item) {
            $item->update([
                'quantity' => $item->quantity + $quantity,
                'price_at_addition' => $price,
            ]);
        } else {
            CartItem::create([
                'cart_id' => $cart->id,
                'medicine_brand_id' => $medicineBrandId,
                'quantity' => max(1, $quantity),
                'price_at_addition' => $price,
            ]);
        }

        return $this->getCart($user);
    }

    public function updateItem(User $user, int $itemId, int $quantity): array
    {
        $cart = $this->getOrCreateCart($user);
        $item = CartItem::where('cart_id', $cart->id)->where('id', $itemId)->firstOrFail();

        if ($quantity < 1) {
            $item->delete();
        } else {
            $item->update(['quantity' => min(100, $quantity)]);
        }

        return $this->getCart($user);
    }

    public function removeItem(User $user, int $itemId): array
    {
        $cart = $this->getOrCreateCart($user);
        CartItem::where('cart_id', $cart->id)->where('id', $itemId)->delete();

        return $this->getCart($user);
    }

    public function clearCart(User $user): array
    {
        $cart = $this->getOrCreateCart($user);
        $cart->items()->delete();

        return $this->formatCart($cart->fresh());
    }

    protected function formatCart(Cart $cart): array
    {
        $items = $cart->items->map(function (CartItem $item) {
            $brand = $item->medicineBrand;

            return [
                'id' => $item->id,
                'medicine_brand_id' => $item->medicine_brand_id,
                'brand_name' => $brand?->brand_name,
                'generic_name' => $brand?->medicine?->generic_name,
                'strength' => $brand?->strength,
                'form' => $brand?->dosage_form,
                'quantity' => $item->quantity,
                'price_at_addition' => (float) $item->price_at_addition,
                'line_total' => round((float) $item->price_at_addition * $item->quantity, 2),
            ];
        });

        $subtotal = round($items->sum('line_total'), 2);

        return [
            'id' => $cart->id,
            'items' => $items->values(),
            'item_count' => $items->sum('quantity'),
            'subtotal' => $subtotal,
        ];
    }
}

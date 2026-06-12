<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\PharmacyOrder;
use App\Models\PharmacyOrderItem;
use App\Models\Prescription;
use App\Models\User;
use Exception;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function __construct(
        protected CartService $cartService
    ) {}

    public function listForUser(User $user, ?string $status = null): array
    {
        $query = PharmacyOrder::with(['patient', 'doctor', 'prescription', 'items'])
            ->orderByDesc('created_at');

        if ($user->role === 'patient') {
            $query->where('patient_id', $user->patient?->id);
        } elseif ($user->role === 'doctor') {
            $query->where('doctor_id', $user->doctor?->id);
        }

        if ($status) {
            $query->where('status', $status);
        }

        return $query->limit(100)->get()->map(fn ($o) => $this->formatOrder($o))->all();
    }

    public function getOrder(User $user, int $id): array
    {
        $order = $this->findOrderForUser($user, $id);
        return $this->formatOrder($order);
    }

    public function placeOrder(User $user, array $options = []): array
    {
        $cart = $this->cartService->getCart($user);
        if (empty($cart['items'])) {
            throw new Exception('Your cart is empty.');
        }

        return DB::transaction(function () use ($user, $cart, $options) {
            $patientId = $options['patient_id'] ?? $user->patient?->id;
            if (!$patientId) {
                throw new Exception('Patient profile required to place an order.');
            }

            $subtotal = (float) $cart['subtotal'];
            $discountPercent = (float) ($options['discount_percent'] ?? 0);
            $discountPercent = min(50, max(0, $discountPercent));
            $discountAmount = round($subtotal * ($discountPercent / 100), 2);
            $total = round($subtotal - $discountAmount, 2);

            $isDoctor = $user->role === 'doctor';
            $status = $isDoctor ? 'pending_doctor_approval' : 'pending';

            $order = PharmacyOrder::create([
                'patient_id' => $patientId,
                'doctor_id' => $isDoctor ? $user->doctor?->id : ($options['doctor_id'] ?? null),
                'prescription_id' => $options['prescription_id'] ?? null,
                'subtotal_amount' => $subtotal,
                'discount_percent' => $discountPercent,
                'discount_reason' => $options['discount_reason'] ?? null,
                'total_amount' => $total,
                'placed_by' => $isDoctor ? 'doctor' : 'patient',
                'notes' => $options['notes'] ?? null,
                'status' => $status,
            ]);

            foreach ($cart['items'] as $item) {
                PharmacyOrderItem::create([
                    'pharmacy_order_id' => $order->id,
                    'medicine_brand_id' => $item['medicine_brand_id'],
                    'medicine_name' => $item['brand_name'] ?? 'Medicine',
                    'generic_name' => $item['generic_name'],
                    'strength' => $item['strength'],
                    'form' => $item['form'],
                    'quantity' => $item['quantity'],
                    'unit_price_bdt' => $item['price_at_addition'],
                    'line_total_bdt' => $item['line_total'],
                ]);
            }

            $cartModel = Cart::find($cart['id']);
            $cartModel?->items()->delete();

            return $this->formatOrder($order->fresh(['patient', 'doctor', 'prescription', 'items']));
        });
    }

    public function confirmDoctorOrder(User $user, int $orderId): array
    {
        $order = PharmacyOrder::where('id', $orderId)
            ->where('doctor_id', $user->doctor?->id)
            ->where('status', 'pending_doctor_approval')
            ->firstOrFail();

        $order->update(['status' => 'pending']);

        return $this->formatOrder($order->fresh(['patient', 'doctor', 'prescription', 'items']));
    }

    public function applyPrescription(User $user, int $orderId, int $prescriptionId, float $discountPercent = 0): array
    {
        $order = $this->findOrderForUser($user, $orderId);
        if (!in_array($order->status, ['pending', 'pending_doctor_approval'], true)) {
            throw new Exception('Cannot apply prescription to this order.');
        }

        $prescription = Prescription::with('prescriptionMedicines')
            ->where('id', $prescriptionId)
            ->where('patient_id', $order->patient_id)
            ->firstOrFail();

        $prescribedBrandIds = $prescription->prescriptionMedicines
            ->pluck('medicine_brand_id')
            ->filter()
            ->map(fn ($id) => (int) $id)
            ->all();

        $orderBrandIds = $order->items->pluck('medicine_brand_id')->filter()->map(fn ($id) => (int) $id)->all();

        $matches = array_intersect($prescribedBrandIds, $orderBrandIds);
        if (empty($matches)) {
            throw new Exception('Cart medicines do not match the selected prescription.');
        }

        $discountPercent = min(50, max(0, $discountPercent));
        $subtotal = (float) $order->subtotal_amount;
        $total = round($subtotal - ($subtotal * $discountPercent / 100), 2);

        $order->update([
            'prescription_id' => $prescriptionId,
            'discount_percent' => $discountPercent,
            'discount_reason' => 'Prescription discount applied',
            'total_amount' => $total,
        ]);

        return $this->formatOrder($order->fresh(['patient', 'doctor', 'prescription', 'items']));
    }

    public function listAdminOrders(?string $status = null): array
    {
        $query = PharmacyOrder::with(['patient', 'doctor', 'prescription', 'items'])
            ->orderByDesc('created_at');

        if ($status) {
            $query->where('status', $status);
        } else {
            $query->whereIn('status', ['pending', 'pending_doctor_approval', 'approved', 'rejected']);
        }

        return $query->limit(200)->get()->map(fn ($o) => $this->formatOrder($o))->all();
    }

    public function approveOrder(int $orderId): array
    {
        $order = PharmacyOrder::findOrFail($orderId);
        if (!in_array($order->status, ['pending', 'pending_doctor_approval'], true)) {
            throw new Exception('Only pending orders can be approved.');
        }

        $order->update([
            'status' => 'approved',
            'approved_at' => now(),
        ]);

        return $this->formatOrder($order->fresh(['patient', 'doctor', 'prescription', 'items']));
    }

    public function rejectOrder(int $orderId, ?string $reason = null): array
    {
        $order = PharmacyOrder::findOrFail($orderId);
        if (!in_array($order->status, ['pending', 'pending_doctor_approval'], true)) {
            throw new Exception('Only pending orders can be rejected.');
        }

        $order->update([
            'status' => 'rejected',
            'rejection_reason' => $reason ?? 'Rejected by admin',
        ]);

        return $this->formatOrder($order->fresh(['patient', 'doctor', 'prescription', 'items']));
    }

    protected function findOrderForUser(User $user, int $id): PharmacyOrder
    {
        $order = PharmacyOrder::with(['patient', 'doctor', 'prescription', 'items'])->findOrFail($id);

        if ($user->role === 'patient' && $order->patient_id !== $user->patient?->id) {
            throw new Exception('Order not found.');
        }
        if ($user->role === 'doctor' && $order->doctor_id !== $user->doctor?->id && $order->placed_by !== 'doctor') {
            throw new Exception('Order not found.');
        }

        return $order;
    }

    protected function formatOrder(PharmacyOrder $order): array
    {
        return [
            'id' => $order->id,
            'patient_id' => $order->patient_id,
            'patient_name' => $order->patient?->name,
            'doctor_id' => $order->doctor_id,
            'doctor_name' => $order->doctor?->name,
            'prescription_id' => $order->prescription_id,
            'subtotal_amount' => (float) $order->subtotal_amount,
            'discount_percent' => (float) $order->discount_percent,
            'discount_reason' => $order->discount_reason,
            'total_amount' => (float) $order->total_amount,
            'status' => $order->status,
            'rejection_reason' => $order->rejection_reason,
            'placed_by' => $order->placed_by,
            'notes' => $order->notes,
            'approved_at' => $order->approved_at?->toIso8601String(),
            'created_at' => $order->created_at?->toIso8601String(),
            'items' => $order->items->map(fn ($i) => [
                'id' => $i->id,
                'medicine_brand_id' => $i->medicine_brand_id,
                'medicine_name' => $i->medicine_name,
                'generic_name' => $i->generic_name,
                'strength' => $i->strength,
                'form' => $i->form,
                'quantity' => $i->quantity,
                'unit_price_bdt' => (float) $i->unit_price_bdt,
                'line_total_bdt' => (float) $i->line_total_bdt,
            ])->values(),
        ];
    }
}

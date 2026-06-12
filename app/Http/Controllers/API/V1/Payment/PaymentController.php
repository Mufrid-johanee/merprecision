<?php

namespace App\Http\Controllers\API\V1\Payment;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Models\Appointment;
use App\Models\DoctorProfile;
use App\Models\PaymentTransaction;
use App\Models\PharmacyOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Karim007\SslcommerzLaravel\SslCommerz\SslCommerzNotification;
use ReflectionClass;

class PaymentController extends Controller
{
    public function initiateAppointment(Request $request): JsonResponse
    {
        Log::info('SSLC Store ID: ' . config('sslcommerz.store_id'));
        Log::info('SSLC Password: ' . (empty(config('sslcommerz.store_password')) ? 'EMPTY' : 'OK'));
        Log::info('SSLC Mode: ' . config('sslcommerz.mode', 'unknown'));

        $validated = $request->validate([
            'appointment_id' => 'required|integer|exists:appointments,id',
        ]);

        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $appointment = Appointment::with('doctor')->findOrFail($validated['appointment_id']);
        if ((int) $appointment->patient_id !== (int) $patient->id) {
            return ApiResponse::error('This appointment does not belong to you.', [], 403);
        }

        $consultationFee = $this->resolveConsultationFee((int) $appointment->doctor_id);
        $platformFee = round($consultationFee * 0.10, 2);
        $fee = round($consultationFee + $platformFee, 2);
        Log::info('[PAYMENT] Initiating', ['appointment_id' => $appointment->id, 'amount' => $fee]);
        if ($fee < 10) {
            return ApiResponse::error('Consultation fee must be at least 10 BDT for online payment.', [], 422);
        }

        $tranId = 'APPT-' . $appointment->id . '-' . time();

        PaymentTransaction::create([
            'type' => 'appointment',
            'reference_id' => $appointment->id,
            'tran_id' => $tranId,
            'amount' => $fee,
            'status' => 'pending',
        ]);

        $user = $request->user();
        $phone = $user->phone ?: '01700000000';

        try {
            $result = $this->initiateSslCommerzPayment(
                amount: $fee,
                tranId: $tranId,
                customerName: $patient->name ?? $user->name ?? 'Patient',
                customerEmail: $patient->email ?? $user->email ?? 'patient@medprecision.test',
                customerPhone: $phone,
                productName: 'Telemedicine Consultation',
            );
        } catch (\Throwable $e) {
            Log::error('SSLCommerz error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => new \stdClass(),
                'errors' => new \stdClass(),
            ], 500);
        }

        if (empty($result['gateway_url'])) {
            $reason = $result['error'] ?? 'Payment gateway unavailable.';
            Log::warning('SSLCommerz gateway URL missing', ['result' => $result]);

            return ApiResponse::error($reason, [], 502);
        }

        return ApiResponse::success(['gateway_url' => $result['gateway_url']]);
    }

    public function initiateOrder(Request $request): JsonResponse
    {
        Log::info('SSLC Store ID: ' . config('sslcommerz.store_id'));
        Log::info('SSLC Password: ' . (empty(config('sslcommerz.store_password')) ? 'EMPTY' : 'OK'));

        $validated = $request->validate([
            'order_id' => 'required|integer|exists:pharmacy_orders,id',
        ]);

        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $order = PharmacyOrder::findOrFail($validated['order_id']);
        if ((int) $order->patient_id !== (int) $patient->id) {
            return ApiResponse::error('This order does not belong to you.', [], 403);
        }

        $amount = (float) $order->total_amount;
        if ($amount < 10) {
            return ApiResponse::error('Order total must be at least 10 BDT for online payment.', [], 422);
        }

        $tranId = 'ORDER-' . $order->id . '-' . time();

        PaymentTransaction::create([
            'type' => 'order',
            'reference_id' => $order->id,
            'tran_id' => $tranId,
            'amount' => $amount,
            'status' => 'pending',
        ]);

        $user = $request->user();
        $phone = $user->phone ?: '01700000000';

        try {
            $result = $this->initiateSslCommerzPayment(
                amount: $amount,
                tranId: $tranId,
                customerName: $patient->name ?? $user->name ?? 'Patient',
                customerEmail: $patient->email ?? $user->email ?? 'patient@medprecision.test',
                customerPhone: $phone,
                productName: 'Medicine Order',
            );
        } catch (\Throwable $e) {
            Log::error('SSLCommerz error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'data' => new \stdClass(),
                'errors' => new \stdClass(),
            ], 500);
        }

        if (empty($result['gateway_url'])) {
            $reason = $result['error'] ?? 'Payment gateway unavailable.';
            Log::warning('SSLCommerz gateway URL missing', ['result' => $result]);

            return ApiResponse::error($reason, [], 502);
        }

        return ApiResponse::success(['gateway_url' => $result['gateway_url']]);
    }

    public function success(Request $request)
    {
        $tranId = $request->input('tran_id');
        $amount = $request->input('amount');
        $currency = $request->input('currency', 'BDT');

        $transaction = PaymentTransaction::where('tran_id', $tranId)->first();
        if (!$transaction) {
            return $this->redirectToFrontend('failed');
        }

        if ($transaction->status === 'success') {
            return $this->redirectToFrontend('success', $transaction->type);
        }

        $sslc = new SslCommerzNotification();
        $valid = $sslc->orderValidate($request->all(), $tranId, $amount, $currency);

        if ($valid === true) {
            DB::transaction(function () use ($transaction, $request) {
                $transaction->update([
                    'status' => 'success',
                    'gateway_response' => $request->all(),
                ]);

                if ($transaction->type === 'appointment') {
                    Appointment::where('id', $transaction->reference_id)->update(['status' => 'confirmed']);
                } elseif ($transaction->type === 'order') {
                    PharmacyOrder::where('id', $transaction->reference_id)->update(['status' => 'paid']);
                }
            });

            return $this->redirectToFrontend('success', $transaction->type);
        }

        $transaction->update([
            'status' => 'failed',
            'gateway_response' => $request->all(),
        ]);

        return $this->redirectToFrontend('failed');
    }

    public function fail(Request $request)
    {
        $tranId = $request->input('tran_id');
        if ($tranId) {
            PaymentTransaction::where('tran_id', $tranId)->update([
                'status' => 'failed',
                'gateway_response' => $request->all(),
            ]);
        }

        return $this->redirectToFrontend('failed');
    }

    public function cancel(Request $request)
    {
        $tranId = $request->input('tran_id');
        if ($tranId) {
            PaymentTransaction::where('tran_id', $tranId)->update([
                'status' => 'failed',
                'gateway_response' => $request->all(),
            ]);
        }

        return $this->redirectToFrontend('cancelled');
    }

    protected function resolveConsultationFee(int $doctorId): float
    {
        $profile = DoctorProfile::where('doctor_id', $doctorId)->first();
        if ($profile) {
            return (float) $profile->consultation_fee;
        }

        $doctor = \App\Models\Doctor::find($doctorId);

        return (float) ($doctor?->consultation_fee ?? 500);
    }

    protected function initiateSslCommerzPayment(
        float $amount,
        string $tranId,
        string $customerName,
        string $customerEmail,
        string $customerPhone,
        string $productName,
    ): array {
        if (empty(config('sslcommerz.store_id')) || empty(config('sslcommerz.store_password'))) {
            throw new \RuntimeException('SSLCommerz store credentials are not configured. Set SSLC_STORE_ID and SSLC_STORE_PASSWORD in .env');
        }

        $sslc = new SslCommerzNotification();
        $sslc->setCustomerInfo([
            'name' => $customerName,
            'email' => $customerEmail,
            'address_1' => 'Bangladesh',
            'city' => 'Dhaka',
            'country' => 'Bangladesh',
            'phone' => $customerPhone,
        ]);
        $sslc->setShipmentInfo([
            'shipping_method' => 'NO',
            'num_of_item' => 1,
        ]);

        $this->mergeSslCommerzData($sslc, [
            'product_name' => $productName,
            'product_category' => 'Healthcare',
            'product_profile' => 'general',
        ]);

        $postData = [
            'total_amount' => number_format($amount, 2, '.', ''),
            'currency' => 'BDT',
            'tran_id' => $tranId,
            'product_category' => 'Healthcare',
        ];

        $response = $sslc->makePayment($postData, 'checkout', 'json');
        Log::info('SSLCommerz raw response', ['response' => $response]);

        return $this->parseGatewayResponse($response);
    }

    /**
     * Package returns JSON string { status, data } for checkout+json — not GatewayPageURL directly.
     */
    protected function parseGatewayResponse(mixed $response): array
    {
        if (is_string($response)) {
            $decoded = json_decode($response, true);
            if (is_array($decoded)) {
                if (!empty($decoded['data']) && is_string($decoded['data']) && str_starts_with($decoded['data'], 'http')) {
                    return ['gateway_url' => $decoded['data']];
                }
                if (!empty($decoded['GatewayPageURL'])) {
                    return ['gateway_url' => $decoded['GatewayPageURL']];
                }
                if (($decoded['status'] ?? '') === 'fail') {
                    return ['error' => $decoded['message'] ?? 'Payment gateway unavailable.'];
                }
            }

            $raw = json_decode($response, true);
            if (is_array($raw) && !empty($raw['GatewayPageURL'])) {
                return ['gateway_url' => $raw['GatewayPageURL']];
            }
        }

        if (is_array($response)) {
            if (!empty($response['GatewayPageURL'])) {
                return ['gateway_url' => $response['GatewayPageURL']];
            }
            if (!empty($response['data']) && is_string($response['data']) && str_starts_with($response['data'], 'http')) {
                return ['gateway_url' => $response['data']];
            }
            if (($response['status'] ?? '') === 'FAILED') {
                return ['error' => $response['curl_error'] ?? 'Could not connect to SSLCommerz API.'];
            }

            return ['error' => $response['failedreason'] ?? $response['message'] ?? 'Payment gateway unavailable.'];
        }

        return ['error' => 'Unexpected payment gateway response.'];
    }

    protected function mergeSslCommerzData(SslCommerzNotification $sslc, array $overrides): void
    {
        $ref = new ReflectionClass($sslc);
        $prop = $ref->getProperty('data');
        $prop->setAccessible(true);
        $data = $prop->getValue($sslc);
        $prop->setValue($sslc, array_merge($data, $overrides));
    }

    protected function redirectToFrontend(string $paymentStatus, ?string $type = null)
    {
        $base = rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/');
        $query = 'payment=' . urlencode($paymentStatus);
        if ($type) {
            $query .= '&type=' . urlencode($type);
        }

        return redirect()->away($base . '?' . $query);
    }
}

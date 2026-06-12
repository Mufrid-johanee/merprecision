<?php

namespace App\Http\Controllers\API\V1\Call;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Models\Appointment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DailyCallController extends Controller
{
    private function roomName(int $appointmentId): string
    {
        return "medprecision-{$appointmentId}";
    }

    private function expTimestamp(): int
    {
        return now()->addHours(2)->timestamp;
    }

    private function apiKey(): string
    {
        return (string) config('services.daily.api_key');
    }

    private function createOrGetRoom(int $appointmentId): string
    {
        $roomName = $this->roomName($appointmentId);
        $exp = $this->expTimestamp();

        $response = Http::withToken($this->apiKey())
            ->acceptJson()
            ->post('https://api.daily.co/v1/rooms', [
                'name' => $roomName,
                'privacy' => 'private',
                'properties' => [
                    'exp' => $exp,
                    'enable_screenshare' => false,
                    'enable_chat' => false,
                    'start_video_off' => false,
                    'start_audio_off' => false,
                ],
            ]);

        if ($response->successful()) {
            return $response->json('url');
        }

        if ($response->status() === 400) {
            $existing = Http::withToken($this->apiKey())
                ->acceptJson()
                ->get("https://api.daily.co/v1/rooms/{$roomName}");

            if ($existing->successful()) {
                return $existing->json('url');
            }
        }

        throw new \RuntimeException(
            $response->json('error')
                ?? $response->json('info')
                ?? 'Failed to create Daily.co room.'
        );
    }

    private function createToken(string $roomName, bool $isOwner): string
    {
        $response = Http::withToken($this->apiKey())
            ->acceptJson()
            ->post('https://api.daily.co/v1/meeting-tokens', [
                'properties' => [
                    'room_name' => $roomName,
                    'is_owner' => $isOwner,
                    'exp' => $this->expTimestamp(),
                ],
            ]);

        if (!$response->successful()) {
            throw new \RuntimeException(
                $response->json('error') ?? 'Failed to create meeting token.'
            );
        }

        return $response->json('token');
    }

    public function createRoom(Request $request): JsonResponse
    {
        $apiKey = config('services.daily.api_key');
        Log::info('Daily API Key loaded: ' . (empty($apiKey) ? 'EMPTY' : 'OK'));
        if (empty($apiKey)) {
            return response()->json(['success' => false, 'message' => 'Daily API not configured'], 500);
        }

        $validated = $request->validate([
            'appointment_id' => 'required|integer|exists:appointments,id',
        ]);

        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        $appointment = Appointment::findOrFail($validated['appointment_id']);

        if ($appointment->doctor_id !== $doctor->id) {
            return ApiResponse::error('This appointment does not belong to you.', [], 403);
        }

        if ($appointment->status === 'cancelled') {
            return ApiResponse::error('Cannot start a cancelled appointment.', [], 422);
        }

        try {
            $roomUrl = $appointment->daily_room_url;
            if (!$roomUrl) {
                $roomUrl = $this->createOrGetRoom($appointment->id);
                $appointment->update(['daily_room_url' => $roomUrl]);
            }

            $token = $this->createToken($this->roomName($appointment->id), true);

            Log::info('[CALL] Room created', ['room_url' => $roomUrl]);

            return ApiResponse::success([
                'room_url' => $roomUrl,
                'token' => $token,
            ], 'Consultation room ready.');
        } catch (\Throwable $e) {
            Log::error('[ERROR] DailyCallController', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return ApiResponse::error($e->getMessage(), [], 502);
        }
    }

    public function joinRoom(Request $request): JsonResponse
    {
        $apiKey = config('services.daily.api_key');
        Log::info('Daily API Key loaded: ' . (empty($apiKey) ? 'EMPTY' : 'OK'));
        if (empty($apiKey)) {
            return response()->json(['success' => false, 'message' => 'Daily API not configured'], 500);
        }

        $validated = $request->validate([
            'appointment_id' => 'required|integer|exists:appointments,id',
        ]);

        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $appointment = Appointment::findOrFail($validated['appointment_id']);

        if ($appointment->patient_id !== $patient->id) {
            return ApiResponse::error('This appointment does not belong to you.', [], 403);
        }

        if ($appointment->status === 'cancelled') {
            return ApiResponse::error('This appointment was cancelled.', [], 422);
        }

        $roomName = $this->roomName($appointment->id);
        $roomUrl = $appointment->daily_room_url;

        if (!$roomUrl) {
            try {
                $roomUrl = $this->createOrGetRoom($appointment->id);
                $appointment->update(['daily_room_url' => $roomUrl]);
            } catch (\Throwable) {
                return ApiResponse::error(
                    'The doctor has not started the call yet. Please try again shortly.',
                    [],
                    404
                );
            }
        }

        try {
            $token = $this->createToken($roomName, false);

            Log::info('[CALL] Patient joined', ['appointment_id' => $appointment->id]);

            return ApiResponse::success([
                'room_url' => $roomUrl,
                'token' => $token,
            ], 'Joined consultation room.');
        } catch (\Throwable $e) {
            return ApiResponse::error($e->getMessage(), [], 502);
        }
    }

    public function endRoom(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'appointment_id' => 'required|integer|exists:appointments,id',
        ]);

        $user = $request->user();
        $appointment = Appointment::findOrFail($validated['appointment_id']);

        $doctor = $user->doctor;
        $patient = $user->patient;

        $allowed = ($doctor && (int) $appointment->doctor_id === (int) $doctor->id)
            || ($patient && (int) $appointment->patient_id === (int) $patient->id);

        if (!$allowed) {
            return ApiResponse::error('Unauthorized', [], 401);
        }

        if ($appointment->status !== 'cancelled') {
            $appointment->update(['status' => 'completed']);
        }

        return ApiResponse::success([
            'appointment_id' => $appointment->id,
            'status' => $appointment->status,
        ], 'Consultation ended.');
    }
}

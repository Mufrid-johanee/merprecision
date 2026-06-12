<?php

namespace App\Http\Controllers\API\V1\Appointment;

use App\Http\Controllers\Controller;
use App\Services\AppointmentService;
use App\Helpers\ApiResponse;
use App\Events\AppointmentBooked;
use App\Events\AppointmentStatusChanged;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AppointmentController extends Controller
{
    public function __construct(
        protected AppointmentService $appointmentService
    ) {}

    /**
     * Reserve / Book a consultation slot.
     */
    public function store(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $validated = $request->validate([
            'doctor_id' => 'required|integer|exists:doctors,id',
            'date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i:s',
            'end_time' => 'required|date_format:H:i:s|after:start_time',
            'payment_gateway' => 'nullable|string|in:bkash,nagad',
            'reason' => 'nullable|string|max:255',
            'symptoms' => 'nullable|string|max:5000',
        ]);

        $validated['patient_id'] = $patient->id;

        try {
            $appointment = $this->appointmentService->bookAppointment($validated);
            event(new AppointmentBooked($appointment));
            return ApiResponse::success($appointment, 'Appointment booked successfully.', 201);
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 400);
        }
    }

    /**
     * Cancel appointment.
     */
    public function cancel(Request $request, int $id): JsonResponse
    {
        try {
            $appointment = Appointment::with(['patient', 'doctor'])->findOrFail($id);
            $this->appointmentService->cancelAppointment($id, $request->user()->id);
            $appointment->refresh();
            event(new AppointmentStatusChanged($appointment, 'cancelled'));
            return ApiResponse::success([], 'Appointment cancelled successfully.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 400);
        }
    }

    /**
     * Join dynamic RTC room.
     */
    public function joinConsultation(Request $request, int $id): JsonResponse
    {
        $canJoin = $this->appointmentService->canJoinConsultation($id, $request->user()->id);

        if (!$canJoin) {
            return ApiResponse::error('Appointment time has not started yet or has already passed.', [], 403);
        }

        $appointment = $this->appointmentService->getAppointmentForJoin($id);
        $roomId = $appointment?->consultationSession?->zego_room_id;

        return ApiResponse::success([
            'room_id' => $roomId,
            'appointment_id' => $id,
        ], 'Permission granted to join the room.');
    }

    public function upcoming(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $appointments = $this->appointmentService->listUpcomingForPatient($patient->id);

        return ApiResponse::success($appointments, 'Upcoming appointments retrieved.');
    }

    public function index(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $appointments = $this->appointmentService->listForPatient($patient->id);

        return ApiResponse::success($appointments, 'Appointments retrieved.');
    }

    public function complete(Request $request, int $id): JsonResponse
    {
        $doctor = $request->user()->doctor;
        if (!$doctor) {
            return ApiResponse::error('Doctor profile not found.', [], 403);
        }

        $validated = $request->validate([
            'consultation_notes' => 'nullable|string|max:10000',
        ]);

        try {
            $appointment = $this->appointmentService->completeAppointment(
                $id,
                $doctor->id,
                $validated['consultation_notes'] ?? null
            );

            event(new AppointmentStatusChanged($appointment->load(['patient', 'doctor']), 'completed'));

            return ApiResponse::success([
                'id' => $appointment->id,
                'status' => $appointment->status,
            ], 'Consultation marked completed.');
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }
}

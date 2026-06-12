<?php

namespace App\Services;

use App\Repositories\Interfaces\IAppointmentRepository;
use App\Models\Appointment;
use App\Models\Payment;
use App\Models\ConsultationSession;
use App\Events\AppointmentBooked;
use App\Events\AppointmentCancelled;
use App\Events\AppointmentStatusChanged;
use App\Models\Doctor;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Exception;

class AppointmentService
{
    public function __construct(
        protected IAppointmentRepository $appointmentRepo,
        protected DoctorService $doctorService
    ) {}

    /**
     * Book appointment with slot validation, transaction handling, and lock safety.
     */
    public function bookAppointment(array $data): Appointment
    {
        return DB::transaction(function () use ($data) {
            // Verify slot is actively available inside weekly template and blocked dates
            $availableSlots = $this->doctorService->getAvailableSlots($data['doctor_id'], $data['date']);
            $slotExists = collect($availableSlots)->contains(function ($slot) use ($data) {
                return $slot['start_time'] === $data['start_time'] && $slot['end_time'] === $data['end_time'];
            });

            if (!$slotExists) {
                throw new Exception('The selected time slot is no longer available. Please choose another time.');
            }

            // Enforces DB pessimistic lock query checking for concurrency protection
            $conflictingBooking = $this->appointmentRepo->findAvailableSlot(
                $data['doctor_id'],
                $data['date'],
                $data['start_time'],
                $data['end_time']
            );

            if ($conflictingBooking) {
                throw new Exception('This time slot has already been booked by someone else.');
            }

            // Create booking
            $doctor = Doctor::find($data['doctor_id']);
            $fee = (float) ($doctor?->consultation_fee ?? 500);

            $appointment = $this->appointmentRepo->create([
                'patient_id' => $data['patient_id'],
                'doctor_id' => $data['doctor_id'],
                'date' => $data['date'],
                'start_time' => $data['start_time'],
                'end_time' => $data['end_time'],
                'status' => 'pending',
                'reason' => $data['reason'] ?? null,
                'symptoms' => $data['symptoms'] ?? null,
            ]);

            Payment::create([
                'appointment_id' => $appointment->id,
                'amount' => $fee,
                'gateway' => $data['payment_gateway'] ?? 'bkash',
                'status' => 'pending',
            ]);

            // Create RTC video signaling room mapping
            ConsultationSession::create([
                'appointment_id' => $appointment->id,
                'zego_room_id' => 'room_appoint_' . $appointment->id . '_' . uniqid(),
            ]);

            return $appointment->load(['patient', 'doctor']);
        });
    }

    public function cancelAppointment(int $appointmentId, int $userId): bool
    {
        $appointment = $this->appointmentRepo->find($appointmentId);
        if (!$appointment) {
            throw new Exception('Appointment not found.');
        }

        // Refund criteria check: must be > 24 hours before consultation time
        $appointmentTime = Carbon::parse($appointment->date->format('Y-m-d') . ' ' . $appointment->start_time);
        if (now()->diffInHours($appointmentTime, false) < 24) {
            throw new Exception('Cannot cancel within 24 hours of the appointment start time.');
        }

        $this->appointmentRepo->updateStatus($appointmentId, 'cancelled');

        if ($appointment->payment) {
            $appointment->payment->update(['status' => 'refunded']);
        }

        event(new AppointmentCancelled($appointment));

        return true;
    }

    public function getAppointmentForJoin(int $appointmentId): ?Appointment
    {
        return $this->appointmentRepo->find($appointmentId);
    }

    public function canJoinConsultation(int $appointmentId, int $userId): bool
    {
        $appointment = $this->appointmentRepo->find($appointmentId);
        if (!$appointment) {
            return false;
        }

        // Users can join from 10 minutes before up to 30 minutes after scheduled time
        $start = Carbon::parse($appointment->date->format('Y-m-d') . ' ' . $appointment->start_time);
        $end = Carbon::parse($appointment->date->format('Y-m-d') . ' ' . $appointment->end_time);

        return now()->between($start->subMinutes(10), $end->addMinutes(30));
    }

    public function listUpcomingForPatient(int $patientId): array
    {
        return Appointment::with(['doctor.specializations', 'doctorReview'])
            ->where('patient_id', $patientId)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->where('date', '>=', now()->toDateString())
            ->orderBy('date')
            ->orderBy('start_time')
            ->get()
            ->map(fn (Appointment $a) => $this->formatAppointment($a))
            ->all();
    }

    public function listForPatient(int $patientId): array
    {
        return Appointment::with(['doctor.specializations', 'doctorReview'])
            ->where('patient_id', $patientId)
            ->orderByDesc('date')
            ->orderByDesc('start_time')
            ->get()
            ->map(fn (Appointment $a) => $this->formatAppointment($a))
            ->all();
    }

    public function completeAppointment(int $appointmentId, int $doctorId, ?string $consultationNotes = null): Appointment
    {
        $appointment = $this->appointmentRepo->find($appointmentId);
        if (!$appointment || $appointment->doctor_id !== $doctorId) {
            throw new Exception('Appointment not found.');
        }

        if (!in_array($appointment->status, ['pending', 'confirmed', 'in_progress'], true)) {
            throw new Exception('This appointment cannot be marked completed.');
        }

        $this->appointmentRepo->updateStatus($appointmentId, 'completed');

        if ($consultationNotes !== null) {
            $appointment->update(['consultation_notes' => $consultationNotes]);
        }

        return $appointment->fresh(['doctor.specializations', 'doctorReview']);
    }

    protected function formatAppointment(Appointment $a): array
    {
        $specialty = $a->doctor?->specializations->first()?->specialty ?? 'General';

        return [
            'id' => $a->id,
            'doctor_id' => $a->doctor_id,
            'doctor_name' => $a->doctor?->name,
            'doctor_specialty' => $specialty,
            'date' => $a->date?->toDateString(),
            'start_time' => $a->start_time,
            'end_time' => $a->end_time,
            'status' => $a->status,
            'reason' => $a->reason,
            'symptoms' => $a->symptoms,
            'has_review' => $a->doctorReview !== null,
            'daily_room_url' => $a->daily_room_url,
        ];
    }
}

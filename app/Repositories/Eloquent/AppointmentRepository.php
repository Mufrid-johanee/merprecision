<?php

namespace App\Repositories\Eloquent;

use App\Models\Appointment;
use App\Repositories\Interfaces\IAppointmentRepository;
use Illuminate\Support\Collection;

class AppointmentRepository implements IAppointmentRepository
{
    public function getDoctorAppointmentsForDate(int $doctorId, string $date): Collection
    {
        return Appointment::where('doctor_id', $doctorId)
            ->where('date', $date)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->get();
    }

    public function findAvailableSlot(int $doctorId, string $date, string $startTime, string $endTime): ?Appointment
    {
        // Enforces lockForUpdate to protect against concurrent reservation race conditions
        return Appointment::where('doctor_id', $doctorId)
            ->where('date', $date)
            ->where('start_time', $startTime)
            ->where('end_time', $endTime)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->lockForUpdate()
            ->first();
    }

    public function create(array $data): Appointment
    {
        return Appointment::create($data);
    }

    public function find(int $id): ?Appointment
    {
        return Appointment::with(['patient', 'doctor', 'consultationSession', 'prescription', 'payment'])->find($id);
    }

    public function updateStatus(int $appointmentId, string $status): bool
    {
        $appointment = Appointment::findOrFail($appointmentId);
        return $appointment->update(['status' => $status]);
    }
}

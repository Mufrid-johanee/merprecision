<?php

namespace App\Repositories\Interfaces;

use App\Models\Appointment;
use Illuminate\Support\Collection;

interface IAppointmentRepository
{
    /**
     * Locate slot bookings for doctor on a specific date.
     */
    public function getDoctorAppointmentsForDate(int $doctorId, string $date): Collection;

    /**
     * Check if a specific slot is available (locks for update).
     */
    public function findAvailableSlot(int $doctorId, string $date, string $startTime, string $endTime): ?Appointment;

    /**
     * Write appointment details to database.
     */
    public function create(array $data): Appointment;

    /**
     * Load an appointment by its ID.
     */
    public function find(int $id): ?Appointment;

    /**
     * Save appointment status adjustments.
     */
    public function updateStatus(int $appointmentId, string $status): bool;
}

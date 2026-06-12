<?php

namespace App\Services;

use App\Repositories\Interfaces\IDoctorRepository;
use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class DoctorService
{
    public function __construct(
        protected IDoctorRepository $doctorRepo
    ) {}

    public function searchDoctors(array $filters): Collection
    {
        return $this->doctorRepo->search($filters);
    }

    public function updateAvailability(int $doctorId, array $slots): void
    {
        $doctor = $this->doctorRepo->find($doctorId);
        if (!$doctor) {
            throw new \Exception('Doctor profile not found.');
        }

        $doctor->availabilities()->delete();

        foreach ($slots as $slot) {
            $doctor->availabilities()->create([
                'day_of_week' => $slot['day_of_week'],
                'start_time' => $slot['start_time'],
                'end_time' => $slot['end_time'],
            ]);
        }
    }

    public function getAvailableSlots(int $doctorId, string $dateString): array
    {
        $doctor = $this->doctorRepo->find($doctorId);
        if (!$doctor) {
            return [];
        }

        $date = Carbon::parse($dateString);
        $dayOfWeek = $date->dayOfWeek; // 0 (Sunday) to 6 (Saturday)

        // Check if date is blocked
        $isBlocked = $doctor->blockedDates()->where('blocked_date', $dateString)->exists();
        if ($isBlocked) {
            return [];
        }

        // Fetch recurring weekly hours for this weekday
        $templates = $doctor->availabilities()->where('day_of_week', $dayOfWeek)->get();
        if ($templates->isEmpty()) {
            return [];
        }

        // Fetch scheduled bookings for this specific date
        $existingBookings = Appointment::where('doctor_id', $doctorId)
            ->where('date', $dateString)
            ->whereIn('status', ['pending', 'confirmed', 'in_progress'])
            ->get();

        $slots = [];
        
        foreach ($templates as $template) {
            $start = Carbon::parse($template->start_time);
            $end = Carbon::parse($template->end_time);

            // Break weekly range into 30-minute consultation intervals
            while ($start->lt($end)) {
                $slotStart = $start->toTimeString();
                $start->addMinutes(30);
                $slotEnd = $start->toTimeString();

                // Verify slot is not booked
                $isBooked = $existingBookings->contains(function ($booking) use ($slotStart, $slotEnd) {
                    return $booking->start_time === $slotStart && $booking->end_time === $slotEnd;
                });

                if (!$isBooked) {
                    $slots[] = [
                        'start_time' => $slotStart,
                        'end_time' => $slotEnd,
                        'formatted' => Carbon::parse($slotStart)->format('g:i A') . ' - ' . Carbon::parse($slotEnd)->format('g:i A')
                    ];
                }
            }
        }

        return $slots;
    }

    public function getDashboardStats(int $doctorId): array
    {
        $doctor = $this->doctorRepo->find($doctorId);
        $fee = (float) ($doctor?->consultation_fee ?? 0);
        $appointments = Appointment::where('doctor_id', $doctorId)->get();
        $completed = $appointments->where('status', 'completed');

        return [
            'total_consultations' => $completed->count(),
            'pending_bookings' => $appointments->whereIn('status', ['pending', 'confirmed'])->count(),
            'total_earnings' => round($completed->count() * $fee, 2),
            'cancelled_bookings' => $appointments->where('status', 'cancelled')->count(),
        ];
    }

    public function getWaitingQueue(int $doctorId): array
    {
        return Appointment::with(['patient'])
            ->where('doctor_id', $doctorId)
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('date')
            ->orderBy('start_time')
            ->get()
            ->map(function ($appt) {
                return [
                    'id' => $appt->id,
                    'appointment_id' => $appt->id,
                    'patient_id' => $appt->patient_id,
                    'patient_name' => $appt->patient?->name ?? 'Patient',
                    'date' => $appt->date,
                    'start_time' => $appt->start_time,
                    'status' => $appt->status,
                    'reason' => $appt->reason ?? 'Telemedicine consultation',
                ];
            })
            ->values()
            ->all();
    }
}

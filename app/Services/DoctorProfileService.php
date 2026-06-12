<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorAvailability;
use App\Models\DoctorProfile;
use App\Models\DoctorSpecialization;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DoctorProfileService
{
    public function getProfile(User $user): ?array
    {
        $doctor = $user->doctor;
        if (!$doctor) {
            return null;
        }

        return $this->formatDoctor($doctor);
    }

    public function saveProfile(User $user, array $data, ?UploadedFile $certificate = null): array
    {
        return DB::transaction(function () use ($user, $data, $certificate) {
            $path = null;
            if ($certificate) {
                $path = $certificate->store('bmdc-certificates', 'public');
            }

            $doctor = Doctor::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'firebase_uid' => $user->firebase_uid,
                    'name' => $data['name'],
                    'dob' => $data['dob'],
                    'gender' => $data['gender'],
                    'bmdc_number' => $data['bmdc_number'],
                    'degree' => $data['degree'],
                    'medical_college' => $data['medical_college'],
                    'passing_year' => $data['passing_year'],
                    'years_of_experience' => $data['years_of_experience'],
                    'consultation_types' => $data['consultation_types'],
                    'languages' => $data['languages'],
                    'available_days' => $data['available_days'],
                    'schedule_start_time' => $data['schedule_start_time'],
                    'schedule_end_time' => $data['schedule_end_time'],
                    'consultation_fee' => $data['consultation_fee'],
                    'status' => 'pending',
                    'is_online' => false,
                    'bmdc_certificate_path' => $path,
                ]
            );

            if ($path && $doctor->wasRecentlyCreated === false) {
                $doctor->update(['bmdc_certificate_path' => $path]);
            }

            DoctorSpecialization::where('doctor_id', $doctor->id)->delete();
            DoctorSpecialization::create([
                'doctor_id' => $doctor->id,
                'specialty' => $data['specialty'],
            ]);

            DoctorAvailability::where('doctor_id', $doctor->id)->delete();
            $dayMap = ['Sat' => 6, 'Sun' => 0, 'Mon' => 1, 'Tue' => 2, 'Wed' => 3, 'Thu' => 4, 'Fri' => 5];
            foreach ($data['available_days'] as $dayLabel) {
                if (!isset($dayMap[$dayLabel])) {
                    continue;
                }
                DoctorAvailability::create([
                    'doctor_id' => $doctor->id,
                    'day_of_week' => $dayMap[$dayLabel],
                    'start_time' => $data['schedule_start_time'],
                    'end_time' => $data['schedule_end_time'],
                ]);
            }

            if ($user->name !== $data['name']) {
                $user->update(['name' => $data['name']]);
            }

            DoctorProfile::updateOrCreate(
                ['doctor_id' => $doctor->id],
                ['consultation_fee' => $data['consultation_fee']]
            );

            return $this->formatDoctor($doctor->fresh(['specializations', 'availabilities']));
        });
    }

    public function toggleOnline(Doctor $doctor): array
    {
        if ($doctor->status !== 'approved') {
            throw new \Exception('Your profile must be approved before going online.');
        }

        $doctor->update(['is_online' => !$doctor->is_online]);

        return ['is_online' => $doctor->is_online];
    }

    public function getEarnings(int $doctorId): array
    {
        $doctor = Doctor::findOrFail($doctorId);
        $fee = (float) $doctor->consultation_fee;

        $appointments = Appointment::where('doctor_id', $doctorId)->get();
        $completed = $appointments->where('status', 'completed');
        $pending = $appointments->whereIn('status', ['pending', 'confirmed']);

        $today = now()->toDateString();
        $todayCount = $completed->filter(fn ($a) => $a->date === $today || $a->updated_at?->toDateString() === $today)->count();

        return [
            'today_patients' => $todayCount,
            'completed_consultations' => $completed->count(),
            'average_rating' => round((float) $doctor->average_rating, 1),
            'total_earnings' => round($completed->count() * $fee, 2),
            'total_completed' => $completed->count(),
            'pending_fee' => round($pending->count() * $fee, 2),
            'consultation_fee' => $fee,
        ];
    }

    protected function formatDoctor(Doctor $doctor): array
    {
        $doctor->loadMissing('specializations', 'availabilities');

        return [
            'id' => $doctor->id,
            'user_id' => $doctor->user_id,
            'firebase_uid' => $doctor->firebase_uid,
            'name' => $doctor->name,
            'dob' => $doctor->dob?->toDateString(),
            'gender' => $doctor->gender,
            'bmdc_number' => $doctor->bmdc_number,
            'degree' => $doctor->degree,
            'medical_college' => $doctor->medical_college,
            'passing_year' => $doctor->passing_year,
            'years_of_experience' => $doctor->years_of_experience,
            'specialty' => $doctor->specializations->first()?->specialty,
            'consultation_types' => $doctor->consultation_types ?? [],
            'languages' => $doctor->languages ?? [],
            'available_days' => $doctor->available_days ?? [],
            'schedule_start_time' => $doctor->schedule_start_time,
            'schedule_end_time' => $doctor->schedule_end_time,
            'consultation_fee' => $doctor->consultation_fee,
            'status' => $doctor->status,
            'is_online' => $doctor->is_online,
            'bmdc_certificate_url' => $doctor->bmdc_certificate_path
                ? Storage::disk('public')->url($doctor->bmdc_certificate_path)
                : null,
        ];
    }
}

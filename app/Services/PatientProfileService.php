<?php

namespace App\Services;

use App\Models\Patient;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class PatientProfileService
{
    public function getProfile(User $user): ?array
    {
        $patient = $user->patient;
        if (!$patient) {
            return null;
        }

        return $this->formatPatient($patient);
    }

    public function saveProfile(User $user, array $data): array
    {
        return DB::transaction(function () use ($user, $data) {
            $patient = Patient::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'firebase_uid' => $user->firebase_uid,
                    'name' => $data['name'],
                    'dob' => $data['dob'],
                    'gender' => $data['gender'],
                    'blood_group' => $data['blood_group'] ?? null,
                    'division' => $data['division'],
                    'district' => $data['district'],
                    'upazila' => $data['upazila'],
                    'village' => $data['village'],
                    'profile_completed' => true,
                ]
            );

            if ($user->name !== $data['name']) {
                $user->update(['name' => $data['name']]);
            }

            return $this->formatPatient($patient->fresh());
        });
    }

    public function listPrescriptions(int $patientId, ?string $search = null): array
    {
        $query = \App\Models\Prescription::with([
            'doctor.specializations',
            'prescriptionMedicines.medicineBrand.medicine',
        ])
            ->where('patient_id', $patientId)
            ->orderByDesc('created_at');

        if ($search) {
            $term = '%' . $search . '%';
            $query->where(function ($q) use ($term) {
                $q->where('diagnosis', 'like', $term)
                    ->orWhere('symptoms', 'like', $term)
                    ->orWhereHas('doctor', fn ($d) => $d->where('name', 'like', $term));
            });
        }

        return $query->get()->map(function ($rx) {
            $specialty = $rx->doctor?->specializations->first()?->specialty ?? 'General';

            return [
                'id' => $rx->id,
                'doctor_name' => $rx->doctor?->name,
                'specialty' => $specialty,
                'date' => $rx->created_at?->toDateString(),
                'diagnosis' => $rx->diagnosis,
                'symptoms' => $rx->symptoms,
                'advice' => $rx->advice,
                'medicine_count' => $rx->prescriptionMedicines->count(),
                'medicines' => $rx->prescriptionMedicines->map(fn ($m) => [
                    'brand_name' => $m->medicineBrand?->brand_name,
                    'generic_name' => $m->medicineBrand?->medicine?->generic_name,
                    'dosage' => $m->dosage,
                    'frequency' => $m->frequency,
                    'duration' => $m->duration,
                    'instructions' => $m->instructions,
                ])->values(),
            ];
        })->all();
    }

    protected function formatPatient(Patient $patient): array
    {
        return [
            'id' => $patient->id,
            'user_id' => $patient->user_id,
            'firebase_uid' => $patient->firebase_uid,
            'name' => $patient->name,
            'dob' => $patient->dob?->toDateString(),
            'gender' => $patient->gender,
            'blood_group' => $patient->blood_group,
            'division' => $patient->division,
            'district' => $patient->district,
            'upazila' => $patient->upazila,
            'village' => $patient->village,
            'profile_completed' => $patient->profile_completed,
        ];
    }
}

<?php

namespace App\Services;

use App\Repositories\Interfaces\IPatientRepository;
use App\Models\Appointment;
use App\Models\MedicalRecord;

class PatientService
{
    public function __construct(
        protected IPatientRepository $patientRepo
    ) {}

    public function getDashboard(int $patientId): array
    {
        $patient = $this->patientRepo->find($patientId);
        if (!$patient) {
            throw new \Exception('Patient profile not found.');
        }
        $patient->load('user');

        $appointments = Appointment::with(['doctor'])
            ->where('patient_id', $patientId)
            ->orderBy('date', 'desc')
            ->orderBy('start_time', 'desc')
            ->take(5)
            ->get();

        $recordsCount = MedicalRecord::where('patient_id', $patientId)->count();

        return [
            'patient' => [
                'id' => $patient->id,
                'name' => $patient->name,
                'email' => $patient->email ?? $patient->user?->email,
                'dob' => $patient->dob?->toDateString(),
                'gender' => $patient->gender,
                'blood_group' => $patient->blood_group,
                'division' => $patient->division,
                'district' => $patient->district,
                'upazila' => $patient->upazila,
                'village' => $patient->village,
            ],
            'recent_appointments' => $appointments,
            'total_medical_records' => $recordsCount,
        ];
    }
}

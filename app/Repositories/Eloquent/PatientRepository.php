<?php

namespace App\Repositories\Eloquent;

use App\Models\Patient;
use App\Repositories\Interfaces\IPatientRepository;

class PatientRepository implements IPatientRepository
{
    public function find(int $id): ?Patient
    {
        return Patient::with(['user', 'medicalRecords'])->find($id);
    }

    public function findByUserId(int $userId): ?Patient
    {
        return Patient::where('user_id', $userId)->first();
    }

    public function update(int $patientId, array $data): bool
    {
        $patient = Patient::findOrFail($patientId);
        return $patient->update($data);
    }
}

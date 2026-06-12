<?php

namespace App\Repositories\Interfaces;

use App\Models\Patient;

interface IPatientRepository
{
    /**
     * Find a patient profile by ID.
     */
    public function find(int $id): ?Patient;

    /**
     * Find patient profile by associated User ID.
     */
    public function findByUserId(int $userId): ?Patient;

    /**
     * Save a patient profile modifications.
     */
    public function update(int $patientId, array $data): bool;
}

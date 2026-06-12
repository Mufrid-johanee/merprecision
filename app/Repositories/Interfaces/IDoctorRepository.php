<?php

namespace App\Repositories\Interfaces;

use App\Models\Doctor;
use Illuminate\Support\Collection;

interface IDoctorRepository
{
    /**
     * Find a doctor by their ID.
     */
    public function find(int $id): ?Doctor;

    /**
     * Search and filter doctors based on parameters.
     */
    public function search(array $filters): Collection;

    /**
     * Retrieve weekly availability for a doctor.
     */
    public function getAvailability(int $doctorId): Collection;

    /**
     * Retrieve blocked leaves/holidays for a doctor.
     */
    public function getBlockedDates(int $doctorId): Collection;

    /**
     * Save a doctor profile changes.
     */
    public function update(int $doctorId, array $data): bool;
}

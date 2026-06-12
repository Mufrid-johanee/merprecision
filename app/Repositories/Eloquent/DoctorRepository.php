<?php

namespace App\Repositories\Eloquent;

use App\Models\Doctor;
use App\Repositories\Interfaces\IDoctorRepository;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

class DoctorRepository implements IDoctorRepository
{
    public function find(int $id): ?Doctor
    {
        return Cache::remember("doctor:profile:{$id}", 86400, function () use ($id) {
            return Doctor::with(['user', 'specializations', 'availabilities'])->find($id);
        });
    }

    public function search(array $filters): Collection
    {
        $query = Doctor::query()->approved()->with(['specializations'])->withCount('reviews');

        if (!empty($filters['specialty'])) {
            $query->whereHas('specializations', function ($q) use ($filters) {
                $q->where('specialty', $filters['specialty']);
            });
        }

        if (isset($filters['fee_max'])) {
            $query->where('consultation_fee', '<=', $filters['fee_max']);
        }

        if (isset($filters['is_online'])) {
            $query->where('is_online', (bool) $filters['is_online']);
        }

        return $query->orderBy('is_online', 'desc')
                     ->orderBy('consultation_fee', 'asc')
                     ->get();
    }

    public function getAvailability(int $doctorId): Collection
    {
        return Doctor::findOrFail($doctorId)->availabilities;
    }

    public function getBlockedDates(int $doctorId): Collection
    {
        return Doctor::findOrFail($doctorId)->blockedDates;
    }

    public function update(int $doctorId, array $data): bool
    {
        Cache::forget("doctor:profile:{$doctorId}");
        $doctor = Doctor::findOrFail($doctorId);
        return $doctor->update($data);
    }
}

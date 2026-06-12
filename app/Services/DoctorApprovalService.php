<?php

namespace App\Services;

use App\Models\Doctor;
use App\Models\User;
use App\Events\DoctorApproved;
use App\Events\DoctorRejected;
use Illuminate\Support\Collection;

class DoctorApprovalService
{
    public function listPending(): Collection
    {
        return Doctor::where('status', 'pending')->with(['user'])->get();
    }

    public function listAll(): Collection
    {
        return Doctor::with(['user', 'specializations'])->orderByDesc('created_at')->get();
    }

    public function approveDoctor(int $doctorId): bool
    {
        $doctor = Doctor::findOrFail($doctorId);
        $doctor->update(['status' => 'approved']);
        event(new DoctorApproved($doctor));
        return true;
    }

    public function rejectDoctor(int $doctorId, string $reason): bool
    {
        $doctor = Doctor::findOrFail($doctorId);
        $doctor->update(['status' => 'rejected']);
        event(new DoctorRejected($doctor, $reason));
        return true;
    }

    public function deleteDoctor(int $doctorId): bool
    {
        $doctor = Doctor::findOrFail($doctorId);
        $user = $doctor->user;
        $doctor->specializations()->delete();
        $doctor->delete();
        if ($user && $user->role === 'doctor') {
            $user->update(['role' => 'patient', 'status' => 'inactive']);
            $user->syncRoles(['patient']);
        }
        return true;
    }
}

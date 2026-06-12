<?php

namespace App\Services;

use App\Models\User;
use App\Models\Doctor;
use App\Events\DoctorRegistered;
use Illuminate\Support\Facades\DB;
use Exception;

class AuthService
{
    /**
     * Doctor application from an authenticated Firebase patient account.
     */
    public function registerDoctorFromUser(User $user, array $data): array
    {
        if ($user->doctor()->exists()) {
            throw new Exception('You already have a doctor profile.');
        }

        return DB::transaction(function () use ($user, $data) {
            $user->update(['role' => 'doctor']);
            $user->syncRoles(['doctor']);

            $doctor = Doctor::create([
                'user_id' => $user->id,
                'name' => $data['name'],
                'bmdc_number' => $data['bmdc_number'],
                'consultation_fee' => $data['consultation_fee'],
                'status' => 'pending',
                'is_online' => false,
            ]);

            foreach ($data['specialties'] as $specialty) {
                $doctor->specializations()->create(['specialty' => $specialty]);
            }

            event(new DoctorRegistered($doctor));

            return ['user' => $user->fresh(), 'doctor' => $doctor];
        });
    }
}

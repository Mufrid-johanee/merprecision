<?php

namespace App\Services;

use App\Models\Doctor;
use App\Models\DoctorAvailability;
use App\Models\DoctorSpecialization;
use App\Models\Patient;
use App\Models\User;
use Exception;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class EmailPasswordAuthService
{
    public function registerPatient(array $data): array
    {
        if (User::where('email', $data['email'])->exists()) {
            throw new Exception('An account with this email already exists.');
        }

        return DB::transaction(function () use ($data) {
            $user = User::create([
                'email' => $data['email'],
                'name' => $data['name'],
                'password' => $data['password'],
                'phone' => null,
                'role' => 'patient',
                'status' => 'active',
            ]);
            $user->assignRole('patient');

            Patient::create([
                'user_id' => $user->id,
                'email' => $data['email'],
                'password' => $user->getAuthPassword(),
                'name' => $data['name'],
                'dob' => $data['dob'],
                'gender' => $data['gender'],
                'blood_group' => $data['blood_group'] ?? null,
                'division' => $data['division'],
                'district' => $data['district'],
                'upazila' => $data['upazila'],
                'village' => $data['village'],
                'profile_completed' => true,
            ]);

            return $this->issueTokenResponse($user);
        });
    }

    public function registerDoctor(array $data, ?UploadedFile $certificate = null): array
    {
        if (User::where('email', $data['email'])->exists()) {
            throw new Exception('An account with this email already exists.');
        }

        if (Doctor::where('bmdc_number', $data['bmdc_number'])->exists()) {
            throw new Exception('This BMDC number is already registered.');
        }

        return DB::transaction(function () use ($data, $certificate) {
            $path = $certificate ? $certificate->store('bmdc-certificates', 'public') : null;

            $user = User::create([
                'email' => $data['email'],
                'name' => $data['name'],
                'password' => $data['password'],
                'phone' => null,
                'role' => 'doctor',
                'status' => 'active',
            ]);
            $user->assignRole('doctor');

            $doctor = Doctor::create([
                'user_id' => $user->id,
                'email' => $data['email'],
                'password' => $user->getAuthPassword(),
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
                'bmdc_certificate_path' => $path,
                'status' => 'pending',
                'is_online' => false,
            ]);

            DoctorSpecialization::create([
                'doctor_id' => $doctor->id,
                'specialty' => $data['specialty'],
            ]);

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

            return $this->issueTokenResponse($user);
        });
    }

    public function loginPatient(string $email, string $password): array
    {
        $user = User::where('email', $email)->where('role', 'patient')->first();
        if (!$user || !$user->password || !Hash::check($password, $user->password)) {
            throw new Exception('Invalid email or password.');
        }
        if ($user->status !== 'active') {
            throw new Exception('Account is inactive.');
        }

        return $this->issueTokenResponse($user);
    }

    public function loginDoctor(string $email, string $password): array
    {
        $user = User::where('email', $email)->where('role', 'doctor')->first();
        if (!$user || !$user->password || !Hash::check($password, $user->password)) {
            throw new Exception('Invalid email or password.');
        }
        if ($user->status !== 'active') {
            throw new Exception('Account is inactive.');
        }

        return $this->issueTokenResponse($user);
    }

    public function loginAdmin(string $email, string $password): array
    {
        $adminEmail = config('services.firebase.admin_email');
        if (!$adminEmail || strcasecmp($email, $adminEmail) !== 0) {
            throw new Exception('Admin access is restricted to the configured administrator email.');
        }

        $user = User::where('email', $email)->first();
        if (!$user) {
            throw new Exception('Invalid email or password.');
        }

        if (!$user->password || !Hash::check($password, $user->password)) {
            throw new Exception('Invalid email or password.');
        }

        if ($user->role !== 'admin') {
            $user->update(['role' => 'admin']);
            $user->syncRoles(['admin']);
        }

        return $this->issueTokenResponse($user);
    }

    protected function issueTokenResponse(User $user): array
    {
        $token = $user->createToken('auth_token')->plainTextToken;
        $profile = $user->role === 'patient' ? $user->patient : ($user->role === 'doctor' ? $user->doctor : null);

        $profileComplete = false;
        $needsProfile = false;

        if ($user->role === 'patient') {
            $needsProfile = !$profile || !$profile->isProfileComplete();
            $profileComplete = $profile && $profile->isProfileComplete();
        } elseif ($user->role === 'doctor') {
            $needsProfile = !$profile || !$profile->hasProfile();
            $profileComplete = $profile && $profile->status === 'approved';
        } elseif ($user->role === 'admin') {
            $profileComplete = true;
        }

        return [
            'user' => $user,
            'profile' => $profile,
            'token' => $token,
            'profile_complete' => $profileComplete,
            'needs_profile' => $needsProfile,
            'doctor_status' => $profile?->status ?? null,
        ];
    }
}

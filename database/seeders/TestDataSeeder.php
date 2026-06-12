<?php

namespace Database\Seeders;

use App\Models\Doctor;
use App\Models\DoctorAvailability;
use App\Models\DoctorProfile;
use App\Models\DoctorSpecialization;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Seeder;

class TestDataSeeder extends Seeder
{
    /** @var array<int, array{day_of_week: int, start: string, end: string}> */
    private array $weekdaySlots = [
        ['day_of_week' => 1, 'start' => '09:00:00', 'end' => '17:00:00'],
        ['day_of_week' => 2, 'start' => '09:00:00', 'end' => '17:00:00'],
        ['day_of_week' => 3, 'start' => '09:00:00', 'end' => '17:00:00'],
        ['day_of_week' => 4, 'start' => '09:00:00', 'end' => '17:00:00'],
        ['day_of_week' => 5, 'start' => '09:00:00', 'end' => '17:00:00'],
    ];

    public function run(): void
    {
        $doctors = [
            [
                'name' => 'Dr. Sarah Ahmed',
                'email' => 'sarah.ahmed.test@gmail.com',
                'specialty' => 'Cardiology',
                'fee' => 500,
                'bmdc' => 'A-10001',
            ],
            [
                'name' => 'Dr. James Rahman',
                'email' => 'james.rahman.test@gmail.com',
                'specialty' => 'Pediatrics',
                'fee' => 400,
                'bmdc' => 'A-10002',
            ],
            [
                'name' => 'Dr. Maria Hossain',
                'email' => 'maria.hossain.test@gmail.com',
                'specialty' => 'Dermatology',
                'fee' => 600,
                'bmdc' => 'A-10003',
            ],
        ];

        foreach ($doctors as $doc) {
            $this->seedDoctor($doc);
        }

        $patients = [
            ['name' => 'Rahim Uddin', 'email' => 'rahim.uddin.test@gmail.com', 'district' => 'Dhaka'],
            ['name' => 'Korim Ali', 'email' => 'korim.ali.test@gmail.com', 'district' => 'Rajshahi'],
            ['name' => 'Fatema Begum', 'email' => 'fatema.begum.test@gmail.com', 'district' => 'Chittagong'],
        ];

        foreach ($patients as $patient) {
            $this->seedPatient($patient);
        }

        $this->seedAdmin();
    }

    private function seedDoctor(array $doc): void
    {
        $user = User::updateOrCreate(
            ['email' => $doc['email']],
            [
                'name' => $doc['name'],
                'google_email' => $doc['email'],
                'google_name' => $doc['name'],
                'role' => 'doctor',
                'status' => 'active',
                'role_selected_at' => now(),
                'password' => null,
            ]
        );

        if (!$user->hasRole('doctor')) {
            $user->syncRoles([]);
            $user->assignRole('doctor');
        }

        $doctor = Doctor::updateOrCreate(
            ['user_id' => $user->id],
            [
                'name' => $doc['name'],
                'bmdc_number' => $doc['bmdc'],
                'consultation_fee' => $doc['fee'],
                'status' => 'approved',
                'is_online' => true,
                'degree' => 'MBBS',
                'medical_college' => 'Dhaka Medical College',
                'passing_year' => 2010,
                'years_of_experience' => 10,
                'consultation_types' => ['video', 'audio'],
                'languages' => ['Bangla', 'English'],
                'available_days' => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                'schedule_start_time' => '09:00:00',
                'schedule_end_time' => '17:00:00',
            ]
        );

        DoctorSpecialization::updateOrCreate(
            ['doctor_id' => $doctor->id, 'specialty' => $doc['specialty']],
            ['specialty' => $doc['specialty']]
        );

        DoctorAvailability::where('doctor_id', $doctor->id)->delete();
        foreach ($this->weekdaySlots as $slot) {
            DoctorAvailability::create([
                'doctor_id' => $doctor->id,
                'day_of_week' => $slot['day_of_week'],
                'start_time' => $slot['start'],
                'end_time' => $slot['end'],
            ]);
        }

        DoctorProfile::updateOrCreate(
            ['doctor_id' => $doctor->id],
            ['consultation_fee' => $doc['fee']]
        );
    }

    private function seedPatient(array $data): void
    {
        $user = User::updateOrCreate(
            ['email' => $data['email']],
            [
                'name' => $data['name'],
                'google_email' => $data['email'],
                'google_name' => $data['name'],
                'role' => 'patient',
                'status' => 'active',
                'role_selected_at' => now(),
                'password' => null,
            ]
        );

        if (!$user->hasRole('patient')) {
            $user->syncRoles([]);
            $user->assignRole('patient');
        }

        Patient::updateOrCreate(
            ['user_id' => $user->id],
            [
                'name' => $data['name'],
                'email' => $data['email'],
                'dob' => '1990-01-15',
                'gender' => 'male',
                'blood_group' => 'B+',
                'division' => 'Dhaka',
                'district' => $data['district'],
                'upazila' => 'Central',
                'village' => 'Ward 1',
                'profile_completed' => true,
            ]
        );
    }

    private function seedAdmin(): void
    {
        $email = 'medprecision.admin.test@gmail.com';

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Admin User',
                'google_email' => $email,
                'google_name' => 'Admin User',
                'role' => 'admin',
                'status' => 'active',
                'role_selected_at' => now(),
                'password' => null,
            ]
        );

        if (!$user->hasRole('admin')) {
            $user->syncRoles([]);
            $user->assignRole('admin');
        }
    }
}

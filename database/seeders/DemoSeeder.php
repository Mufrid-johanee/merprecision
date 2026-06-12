<?php

namespace Database\Seeders;

use App\Models\Doctor;
use App\Models\DoctorAvailability;
use App\Models\DoctorSpecialization;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $patientUser = User::firstOrCreate(
            ['phone' => '01700000001'],
            [
                'password' => Hash::make('password123'),
                'role' => 'patient',
                'status' => 'active',
            ]
        );
        $patientUser->assignRole('patient');

        Patient::firstOrCreate(
            ['user_id' => $patientUser->id],
            [
                'name' => 'রহিম উদ্দিন',
                'dob' => '1990-05-15',
                'gender' => 'male',
                'blood_group' => 'B+',
                'district' => 'Netrokona',
                'upazila' => 'Kendua',
            ]
        );

        $doctors = [
            [
                'phone' => '01800000001',
                'name' => 'Dr. Fatima Rahman',
                'bmdc' => 'BMDC-10001',
                'fee' => 500,
                'specialties' => ['Primary Care', 'Cardiology'],
            ],
            [
                'phone' => '01800000002',
                'name' => 'Dr. Karim Hassan',
                'bmdc' => 'BMDC-10002',
                'fee' => 600,
                'specialties' => ['Neurology'],
            ],
            [
                'phone' => '01800000003',
                'name' => 'Dr. Nusrat Jahan',
                'bmdc' => 'BMDC-10003',
                'fee' => 450,
                'specialties' => ['Dermatology', 'Primary Care'],
            ],
        ];

        foreach ($doctors as $index => $data) {
            $user = User::firstOrCreate(
                ['phone' => $data['phone']],
                [
                    'password' => Hash::make('password123'),
                    'role' => 'doctor',
                    'status' => 'active',
                ]
            );
            $user->assignRole('doctor');

            $doctor = Doctor::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'name' => $data['name'],
                    'bmdc_number' => $data['bmdc'],
                    'consultation_fee' => $data['fee'],
                    'status' => 'approved',
                    'is_online' => $index === 0,
                ]
            );

            foreach ($data['specialties'] as $specialty) {
                DoctorSpecialization::firstOrCreate([
                    'doctor_id' => $doctor->id,
                    'specialty' => $specialty,
                ]);
            }

            if ($doctor->availabilities()->count() === 0) {
                foreach ([1, 2, 3, 4, 5] as $day) {
                    DoctorAvailability::create([
                        'doctor_id' => $doctor->id,
                        'day_of_week' => $day,
                        'start_time' => '09:00:00',
                        'end_time' => '17:00:00',
                    ]);
                }
            }
        }
    }
}

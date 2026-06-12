<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL', 'admin@medprecision.local');
        $password = env('ADMIN_PASSWORD', 'Admin@12345');

        $user = User::firstOrCreate(
            ['email' => $email],
            [
                'name' => 'Platform Admin',
                'phone' => null,
                'password' => Hash::make($password),
                'role' => 'admin',
                'status' => 'active',
                'role_selected_at' => now(),
                'google_email' => $email,
                'google_name' => 'Platform Admin',
            ]
        );

        if (!$user->password) {
            $user->update(['password' => Hash::make($password), 'role' => 'admin']);
        }

        if (!$user->role_selected_at) {
            $user->update(['role_selected_at' => now(), 'role' => 'admin']);
        }

        $user->assignRole('admin');
    }
}

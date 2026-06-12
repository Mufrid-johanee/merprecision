<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RoleSeeder;
use Tests\TestCase;

class SmokeTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    public function test_health_check(): void
    {
        $response = $this->get('/up');
        $response->assertStatus(200);
    }

    public function test_firebase_auth_endpoint_exists(): void
    {
        $response = $this->postJson('/api/v1/auth/firebase', []);
        $response->assertStatus(422);
    }

    public function test_medicine_search_returns_data(): void
    {
        $response = $this->getJson('/api/v1/medicines/search?q=para&type=generic&page=1');
        $response->assertStatus(200)->assertJsonPath('success', true);
    }

    public function test_doctor_list_returns_data(): void
    {
        $response = $this->getJson('/api/v1/doctors');
        $response->assertStatus(200)->assertJsonPath('success', true);
    }

    public function test_protected_route_requires_auth(): void
    {
        $response = $this->getJson('/api/v1/admin/dashboard/stats');
        $response->assertStatus(401)->assertJsonPath('message', 'Unauthorized');
    }

    public function test_admin_route_requires_admin_role(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'patient-smoke@test.com'],
            [
                'name' => 'Patient User',
                'role' => 'patient',
                'status' => 'active',
                'role_selected_at' => now(),
            ]
        );
        if (!$user->hasRole('patient')) {
            $user->assignRole('patient');
        }
        $token = $user->createToken('test')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/admin/dashboard/stats');

        $response->assertStatus(403);
    }

    public function test_test_data_seeded(): void
    {
        $this->assertTrue(
            User::where('email', 'rahim.uddin.test@gmail.com')->exists(),
            'Seeded patient rahim.uddin.test@gmail.com not found. Run: php artisan db:seed --class=TestDataSeeder'
        );
        $this->assertTrue(User::where('email', 'sarah.ahmed.test@gmail.com')->exists());
        $this->assertTrue(User::where('email', 'medprecision.admin.test@gmail.com')->exists());
    }

    public function test_payment_endpoint_exists(): void
    {
        $response = $this->postJson('/api/v1/payment/initiate-appointment', []);
        $response->assertStatus(401);
    }

    public function test_platform_feedback_can_be_submitted(): void
    {
        $response = $this->postJson('/api/v1/feedback/platform', [
            'rating' => 5,
            'category' => 'general',
            'comment' => 'The patient portal is easy to use and helpful.',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $this->assertDatabaseHas('platform_feedbacks', [
            'rating' => 5,
            'category' => 'general',
        ]);
    }
}

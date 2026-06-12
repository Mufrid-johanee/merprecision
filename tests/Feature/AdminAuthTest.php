<?php

namespace Tests\Feature;

use Tests\TestCase;

class AdminAuthTest extends TestCase
{
    public function test_admin_stats_requires_authentication(): void
    {
        $response = $this->getJson('/api/v1/admin/dashboard/stats');

        $response->assertStatus(401)
            ->assertJsonPath('message', 'Unauthorized');
    }
}

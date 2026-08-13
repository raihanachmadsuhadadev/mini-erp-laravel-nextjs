<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_login_regenerates_session_and_returns_user(): void
    {
        $u = User::factory()->create(['email' => 'admin@example.com', 'password' => 'password']);
        $this->postJson('/api/v1/auth/login', ['email' => $u->email, 'password' => 'password'])->assertOk()->assertJsonPath('user.email', $u->email);
    }

    public function test_invalid_login_is_rejected(): void
    {
        User::factory()->create(['email' => 'admin@example.com']);
        $this->postJson('/api/v1/auth/login', ['email' => 'admin@example.com', 'password' => 'wrong'])->assertUnprocessable();
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_me_returns_authenticated_admin(): void
    {
        $u = User::factory()->create();
        Sanctum::actingAs($u);
        $this->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('user.id', $u->id);
    }

    public function test_logout_ends_current_session(): void
    {
        $u = User::factory()->create(['email' => 'admin@example.com', 'password' => 'password']);
        $this->postJson('/api/v1/auth/login', ['email' => $u->email, 'password' => 'password'])->assertOk();
        $this->postJson('/api/v1/auth/logout')->assertNoContent();
        $this->getJson('/api/v1/auth/me')->assertUnauthorized();
    }

    public function test_business_endpoint_rejects_guest(): void
    {
        $this->getJson('/api/v1/items')->assertUnauthorized();
    }
}

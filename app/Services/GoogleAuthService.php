<?php

namespace App\Services;

use App\Models\Patient;
use App\Models\User;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class GoogleAuthService
{
    public function __construct(
        protected AuthService $authService
    ) {}

  /**
   * Verify Google ID token and sign in or register patient.
   */
    public function loginWithGoogle(string $idToken): array
    {
        $clientId = config('services.google.client_id');
        if (!$clientId) {
            throw new Exception('Google sign-in is not configured.');
        }

        $response = Http::get('https://oauth2.googleapis.com/tokeninfo', [
            'id_token' => $idToken,
        ]);

        if (!$response->successful()) {
            throw new Exception('Invalid Google token.');
        }

        $payload = $response->json();
        if (($payload['aud'] ?? '') !== $clientId) {
            throw new Exception('Google token audience mismatch.');
        }

        $googleId = $payload['sub'] ?? null;
        $email = $payload['email'] ?? null;
        $name = $payload['name'] ?? 'Google User';

        if (!$googleId || !$email) {
            throw new Exception('Google account email is required.');
        }

        return DB::transaction(function () use ($googleId, $email, $name) {
            $user = User::where('google_id', $googleId)->orWhere('email', $email)->first();

            if (!$user) {
                $phone = $this->syntheticPhone($googleId);
                $user = User::create([
                    'phone' => $phone,
                    'email' => $email,
                    'name' => $name,
                    'google_id' => $googleId,
                    'password' => bcrypt(Str::random(32)),
                    'role' => 'patient',
                    'status' => 'active',
                ]);
                $user->assignRole('patient');

                Patient::create([
                    'user_id' => $user->id,
                    'name' => $name,
                    'dob' => '1990-01-01',
                    'gender' => 'other',
                    'district' => 'Dhaka',
                    'upazila' => 'Unknown',
                ]);
            } else {
                $user->update([
                    'google_id' => $googleId,
                    'email' => $email,
                    'name' => $user->name ?: $name,
                ]);
            }

            $token = $user->createToken('auth_token')->plainTextToken;
            $profile = $user->role === 'patient' ? $user->patient : ($user->role === 'doctor' ? $user->doctor : null);

            return compact('user', 'profile', 'token');
        });
    }

    protected function syntheticPhone(string $googleId): string
    {
        for ($i = 0; $i < 50; $i++) {
            $num = str_pad((string) (abs(crc32($googleId . $i)) % 100000000), 8, '0', STR_PAD_LEFT);
            $phone = '01' . substr($num, 0, 9);
            if (!User::where('phone', $phone)->exists()) {
                return $phone;
            }
        }

        throw new Exception('Could not allocate phone for Google account.');
    }
}

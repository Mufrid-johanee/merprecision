<?php

namespace App\Services;

use App\Models\User;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;

class FirebaseAuthService
{
    /**
     * Verify Firebase ID token and sign in or register the user.
     */
    public function loginWithFirebaseToken(string $idToken): array
    {
        $apiKey = config('services.firebase.api_key');
        if (!$apiKey) {
            throw new Exception('Firebase is not configured. Set FIREBASE_API_KEY in .env');
        }

        $response = Http::post(
            'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' . $apiKey,
            ['idToken' => $idToken]
        );

        if (!$response->successful()) {
            throw new Exception('Invalid or expired Firebase token.');
        }

        $users = $response->json('users', []);
        if (empty($users)) {
            throw new Exception('Firebase user not found.');
        }

        $fbUser = $users[0];
        $firebaseUid = $fbUser['localId'] ?? null;
        $email = $fbUser['email'] ?? null;
        $name = $fbUser['displayName'] ?? ($email ? explode('@', $email)[0] : 'User');
        $photoUrl = $fbUser['photoUrl'] ?? null;

        if (!$firebaseUid || !$email) {
            throw new Exception('Firebase account must have a verified email.');
        }

        return DB::transaction(function () use ($firebaseUid, $email, $name, $photoUrl, $fbUser) {
            $user = User::where('google_uid', $firebaseUid)
                ->orWhere('firebase_uid', $firebaseUid)
                ->orWhere('email', $email)
                ->first();

            $isNewUser = false;

            if (!$user) {
                $isNewUser = true;
                $user = User::create([
                    'email' => $email,
                    'name' => $name,
                    'firebase_uid' => $firebaseUid,
                    'google_id' => $firebaseUid,
                    'google_uid' => $firebaseUid,
                    'google_email' => $email,
                    'google_name' => $name,
                    'google_avatar' => $photoUrl,
                    'phone' => null,
                    'password' => null,
                    'role' => 'pending',
                    'status' => 'active',
                ]);
            } else {
                $user->update([
                    'firebase_uid' => $firebaseUid,
                    'google_id' => $firebaseUid,
                    'google_uid' => $firebaseUid,
                    'google_email' => $email,
                    'google_name' => $user->google_name ?: $name,
                    'google_avatar' => $photoUrl ?: $user->google_avatar,
                    'email' => $email,
                    'name' => $user->name ?: $name,
                ]);
            }

            $needsRoleSelection = $user->role === 'pending' || $user->role_selected_at === null;

            if (!$needsRoleSelection && !$user->hasRole($user->role)) {
                $user->assignRole($user->role);
            }

            $token = $user->createToken('auth_token')->plainTextToken;

            return array_merge(
                $this->buildAuthState($user),
                [
                    'token' => $token,
                    'is_new_user' => $isNewUser,
                    'needs_role_selection' => $needsRoleSelection,
                    'firebase' => [
                        'email_verified' => ($fbUser['emailVerified'] ?? 'false') === 'true',
                    ],
                ]
            );
        });
    }

    /**
     * Apply login portal role (first sign-in or switching interface at sign-in).
     */
    public function setUserRole(User $user, string $role, ?string $adminSecret = null): array
    {
        if (!in_array($role, ['patient', 'doctor', 'admin'], true)) {
            throw new Exception('Invalid role.');
        }

        if ($role === 'admin') {
            $expected = config('services.firebase.admin_secret_code');
            if (!$expected || !hash_equals((string) $expected, (string) ($adminSecret ?? ''))) {
                throw new Exception('Invalid admin secret code.');
            }
        }

        if ($user->role === $role && $user->role !== 'pending' && $user->role_selected_at !== null) {
            $user->refresh();
            return $this->buildAuthState($user);
        }

        return DB::transaction(function () use ($user, $role) {
            $user->syncRoles([]);
            $user->update([
                'role' => $role,
                'role_selected_at' => $user->role_selected_at ?? now(),
            ]);
            $user->assignRole($role);
            $user->refresh();

            return $this->buildAuthState($user);
        });
    }

    public function resolveAuthState(User $user): array
    {
        return $this->buildAuthState($user);
    }

    protected function buildAuthState(User $user): array
    {
        $profile = null;
        $profileComplete = false;
        $needsProfile = false;

        if ($user->role === 'patient') {
            $profile = $user->patient;
            $needsProfile = !$profile || !$profile->isProfileComplete();
            $profileComplete = $profile && $profile->isProfileComplete();
        } elseif ($user->role === 'doctor') {
            $profile = $user->doctor;
            $needsProfile = !$profile || !$profile->hasProfile();
            $profileComplete = $profile && $profile->status === 'approved';
        } elseif ($user->role === 'admin') {
            $profileComplete = true;
        }

        $needsRoleSelection = $user->role === 'pending' || $user->role_selected_at === null;

        return [
            'user' => $user,
            'profile' => $profile,
            'profile_complete' => $profileComplete,
            'needs_profile' => $needsProfile,
            'needs_role_selection' => $needsRoleSelection,
            'is_new_user' => false,
        ];
    }
}

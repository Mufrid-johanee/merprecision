<?php

namespace App\Http\Controllers\API\V1\Auth;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\AuthService;
use App\Services\FirebaseAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function __construct(
        protected AuthService $authService,
        protected FirebaseAuthService $firebaseAuthService
    ) {}

    protected function authPayload(array $result): array
    {
        $user = $result['user'];

        return [
            'user' => [
                'id' => $user->id,
                'email' => $user->email ?? $user->google_email,
                'name' => $user->name ?? $user->google_name,
                'role' => $user->role,
                'google_avatar' => $user->google_avatar,
                'google_name' => $user->google_name,
            ],
            'token' => $result['token'] ?? null,
            'role' => $user->role,
            'is_new_user' => (bool) ($result['is_new_user'] ?? false),
            'needs_role_selection' => (bool) ($result['needs_role_selection'] ?? false),
            'profile_complete' => $result['profile_complete'] ?? false,
            'needs_profile' => $result['needs_profile'] ?? false,
            'doctor_status' => $result['profile']?->status ?? null,
        ];
    }

    /**
     * Firebase Google sign-in — sole auth method.
     */
    public function firebaseLogin(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'id_token' => 'required|string',
        ]);

        try {
            $result = $this->firebaseAuthService->loginWithFirebaseToken($validated['id_token']);
            $user = $result['user'];
            Log::info('[AUTH] Firebase login attempt', ['email' => $user->email ?? $user->google_email]);
            if (!empty($result['is_new_user'])) {
                Log::info('[AUTH] User created', ['id' => $user->id, 'role' => $user->role]);
            } else {
                Log::info('[AUTH] Existing user login', ['id' => $user->id, 'role' => $user->role]);
            }
            return ApiResponse::success($this->authPayload($result), 'Sign-in successful.');
        } catch (\Exception $e) {
            Log::error('[ERROR] AuthController', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return ApiResponse::error($e->getMessage(), [], 401);
        }
    }

    /**
     * Current session — sync role/profile state with the frontend.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $result = $this->firebaseAuthService->resolveAuthState($user);

        return ApiResponse::success(
            $this->authPayload(array_merge($result, [
                'token' => null,
                'is_new_user' => false,
            ])),
            'Session retrieved.'
        );
    }

    /**
     * First-time role selection after Google sign-in.
     */
    public function setRole(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'role' => 'required|in:patient,doctor,admin',
            'admin_secret_code' => 'nullable|string|max:100',
        ]);

        try {
            $result = $this->firebaseAuthService->setUserRole(
                $request->user(),
                $validated['role'],
                $validated['admin_secret_code'] ?? null
            );

            $payload = $this->authPayload(array_merge($result, [
                'is_new_user' => false,
                'needs_role_selection' => false,
            ]));

            return ApiResponse::success($payload, 'Role selected successfully.');
        } catch (\Exception $e) {
            Log::error('[ERROR] AuthController', ['message' => $e->getMessage(), 'trace' => $e->getTraceAsString()]);
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    /**
     * Doctor application after Firebase sign-in (legacy).
     */
    public function registerDoctor(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'bmdc_number' => 'required|string|unique:doctors,bmdc_number',
            'consultation_fee' => 'required|numeric|min:0',
            'specialties' => 'required|array|min:1',
            'specialties.*' => 'string|max:100',
            'district' => 'nullable|string|max:50',
            'upazila' => 'nullable|string|max:50',
        ]);

        $user = $request->user();
        if ($user->role !== 'patient') {
            return ApiResponse::error('Only patients can apply to become doctors.', [], 422);
        }

        try {
            $data = $this->authService->registerDoctorFromUser($user, $validated);
            return ApiResponse::success($data, 'Doctor application submitted. Awaiting admin approval.', 201);
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 400);
        }
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();
        return ApiResponse::success([], 'Logged out successfully.');
    }
}

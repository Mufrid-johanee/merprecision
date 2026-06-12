<?php

namespace App\Http\Controllers\API\V1\Feedback;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Models\User;
use App\Services\FeedbackService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;

class FeedbackController extends Controller
{
    public function __construct(
        protected FeedbackService $feedbackService
    ) {}

    public function doctorReviews(int $doctorId): JsonResponse
    {
        $reviews = $this->feedbackService->listDoctorReviews($doctorId);

        return ApiResponse::success($reviews, 'Doctor reviews retrieved.');
    }

    public function submitDoctorReview(Request $request, int $appointmentId): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return ApiResponse::error('Patient profile not found.', [], 403);
        }

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:2000',
        ]);

        try {
            $review = $this->feedbackService->submitDoctorReview(
                $patient->id,
                $appointmentId,
                $validated['rating'],
                $validated['comment'] ?? null
            );

            return ApiResponse::success($review, 'Thank you for your feedback.', 201);
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    public function submitPlatformFeedback(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:100',
            'email' => 'nullable|email|max:150',
            'rating' => 'required|integer|min:1|max:5',
            'category' => 'nullable|in:general,bug,feature,experience',
            'comment' => 'required|string|min:10|max:2000',
        ]);

        try {
            $feedback = $this->feedbackService->submitPlatformFeedback(
                $validated,
                $this->optionalUser($request)
            );

            return ApiResponse::success($feedback, 'Thank you for your feedback.', 201);
        } catch (\Exception $e) {
            return ApiResponse::error($e->getMessage(), [], 422);
        }
    }

    /** Resolve authenticated user on public routes when a Bearer token is present. */
    protected function optionalUser(Request $request): ?User
    {
        if ($request->user()) {
            return $request->user();
        }

        $token = $request->bearerToken();
        if (!$token) {
            return null;
        }

        $accessToken = PersonalAccessToken::findToken($token);

        return $accessToken?->tokenable;
    }
}

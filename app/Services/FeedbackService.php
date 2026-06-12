<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorReview;
use App\Models\PlatformFeedback;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Exception;

class FeedbackService
{
    public function submitDoctorReview(int $patientId, int $appointmentId, int $rating, ?string $comment): DoctorReview
    {
        if ($rating < 1 || $rating > 5) {
            throw new Exception('Rating must be between 1 and 5.');
        }

        $appointment = Appointment::with('doctorReview')->find($appointmentId);
        if (!$appointment || $appointment->patient_id !== $patientId) {
            throw new Exception('Appointment not found.');
        }

        if ($appointment->status !== 'completed') {
            throw new Exception('You can only review completed consultations.');
        }

        if ($appointment->doctorReview) {
            throw new Exception('You have already reviewed this consultation.');
        }

        return DB::transaction(function () use ($appointment, $patientId, $rating, $comment) {
            $review = DoctorReview::create([
                'appointment_id' => $appointment->id,
                'patient_id' => $patientId,
                'doctor_id' => $appointment->doctor_id,
                'rating' => $rating,
                'comment' => $comment,
            ]);

            $this->recalculateDoctorRating($appointment->doctor_id);

            return $review->load('patient:id,name');
        });
    }

    public function recalculateDoctorRating(int $doctorId): void
    {
        $stats = DoctorReview::where('doctor_id', $doctorId)
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total')
            ->first();

        Doctor::where('id', $doctorId)->update([
            'average_rating' => round((float) ($stats->avg_rating ?? 0), 2),
        ]);
    }

    public function listDoctorReviews(int $doctorId, int $limit = 20): array
    {
        return DoctorReview::with(['patient:id,name'])
            ->where('doctor_id', $doctorId)
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get()
            ->map(fn (DoctorReview $r) => [
                'id' => $r->id,
                'rating' => $r->rating,
                'comment' => $r->comment,
                'patient_name' => $r->patient?->name ?? 'Patient',
                'created_at' => $r->created_at?->toDateString(),
            ])
            ->all();
    }

    public function submitPlatformFeedback(array $data, ?User $user = null): PlatformFeedback
    {
        $rating = (int) ($data['rating'] ?? 0);
        if ($rating < 1 || $rating > 5) {
            throw new Exception('Rating must be between 1 and 5.');
        }

        $comment = trim($data['comment'] ?? '');
        if ($comment === '') {
            throw new Exception('Feedback comment is required.');
        }

        return PlatformFeedback::create([
            'user_id' => $user?->id,
            'name' => $data['name'] ?? $user?->name ?? $user?->google_name,
            'email' => $data['email'] ?? $user?->email ?? $user?->google_email,
            'rating' => $rating,
            'category' => $data['category'] ?? 'general',
            'comment' => $comment,
        ]);
    }
}

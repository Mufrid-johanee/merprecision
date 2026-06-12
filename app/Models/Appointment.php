<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'date',
        'start_time',
        'end_time',
        'status',
        'reason',
        'symptoms',
        'consultation_notes',
        'daily_room_url',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    /**
     * Relationship with Patient profile.
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    /**
     * Relationship with Doctor profile.
     */
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    /**
     * Relationship with interactive session signaling.
     */
    public function consultationSession()
    {
        return $this->hasOne(ConsultationSession::class);
    }

    /**
     * Relationship with prescription records.
     */
    public function prescription()
    {
        return $this->hasOne(Prescription::class);
    }

    /**
     * Relationship with payment ledger.
     */
    public function payment()
    {
        return $this->hasOne(Payment::class);
    }

    public function doctorReview()
    {
        return $this->hasOne(DoctorReview::class);
    }
}

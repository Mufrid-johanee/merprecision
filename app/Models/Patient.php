<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Patient extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'firebase_uid',
        'email',
        'password',
        'name',
        'dob',
        'gender',
        'blood_group',
        'division',
        'district',
        'upazila',
        'village',
        'profile_completed',
    ];

    protected $casts = [
        'dob' => 'date',
        'profile_completed' => 'boolean',
    ];

    public function isProfileComplete(): bool
    {
        return (bool) $this->profile_completed;
    }

    /**
     * Relationship with base User account.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relationship with Appointments.
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    /**
     * Relationship with EHR Medical Records.
     */
    public function medicalRecords()
    {
        return $this->hasMany(MedicalRecord::class);
    }

    /**
     * Relationship with prescriptions.
     */
    public function prescriptions()
    {
        return $this->hasMany(Prescription::class);
    }
}

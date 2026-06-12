<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class Doctor extends Model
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
        'bmdc_number',
        'degree',
        'medical_college',
        'passing_year',
        'years_of_experience',
        'consultation_types',
        'languages',
        'available_days',
        'schedule_start_time',
        'schedule_end_time',
        'bmdc_certificate_path',
        'consultation_fee',
        'status',
        'is_online',
        'average_rating',
    ];

    protected $casts = [
        'dob' => 'date',
        'consultation_fee' => 'decimal:2',
        'is_online' => 'boolean',
        'consultation_types' => 'array',
        'languages' => 'array',
        'available_days' => 'array',
        'average_rating' => 'decimal:2',
    ];

    public function hasProfile(): bool
    {
        return !empty($this->bmdc_number);
    }

    /**
     * Relationship with base User.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relationship with specializations.
     */
    public function specializations()
    {
        return $this->hasMany(DoctorSpecialization::class);
    }

    /**
     * Relationship with weekly availability templates.
     */
    public function availabilities()
    {
        return $this->hasMany(DoctorAvailability::class);
    }

    /**
     * Relationship with blocked holidays / leaves.
     */
    public function blockedDates()
    {
        return $this->hasMany(DoctorBlockedDate::class);
    }

    /**
     * Relationship with scheduled appointments.
     */
    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function reviews()
    {
        return $this->hasMany(DoctorReview::class);
    }

    public function profile()
    {
        return $this->hasOne(DoctorProfile::class);
    }

    /**
     * Filter by active approval status scope.
     */
    public function scopeApproved(Builder $query): Builder
    {
        return $query->where('status', 'approved');
    }

    /**
     * Filter by online availability scope.
     */
    public function scopeOnline(Builder $query): Builder
    {
        return $query->where('is_online', true);
    }
}

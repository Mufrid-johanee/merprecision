<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorAvailability extends Model
{
    use HasFactory;

    protected $table = 'doctor_availability';

    protected $fillable = [
        'doctor_id',
        'day_of_week', // 0 (Sunday) to 6 (Saturday)
        'start_time',
        'end_time',
    ];

    public $timestamps = false;

    /**
     * Relationship back to Doctor profile.
     */
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}

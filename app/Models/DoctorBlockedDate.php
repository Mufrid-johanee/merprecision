<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorBlockedDate extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'blocked_date',
    ];

    protected $casts = [
        'blocked_date' => 'date',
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

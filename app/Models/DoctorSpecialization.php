<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DoctorSpecialization extends Model
{
    protected $table = 'doctor_specializations';

    protected $fillable = [
        'doctor_id',
        'specialty',
    ];

    public $timestamps = false;

    /**
     * Relationship back to doctor profile.
     */
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}

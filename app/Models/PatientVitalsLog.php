<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PatientVitalsLog extends Model
{
    protected $table = 'patient_vitals_log';

    protected $fillable = [
        'patient_id',
        'heart_rate',
        'blood_pressure',
        'glucose_level',
        'weight_kg',
        'height_cm',
        'notes',
        'logged_at',
    ];

    protected $casts = [
        'glucose_level' => 'decimal:2',
        'weight_kg' => 'decimal:2',
        'height_cm' => 'decimal:2',
        'logged_at' => 'datetime',
    ];

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}

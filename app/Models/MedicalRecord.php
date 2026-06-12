<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MedicalRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'title',
        'record_type', // prescription, diagnostic_report, other
        'file_path',
    ];

    /**
     * Relationship back to patient profile.
     */
    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }
}

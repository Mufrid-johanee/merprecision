<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PrescriptionMedicine extends Model
{
    use HasFactory;

    protected $fillable = [
        'prescription_id',
        'medicine_brand_id',
        'dosage',
        'frequency',
        'duration',
        'instructions',
    ];

    public $timestamps = false;

    /**
     * Relationship back to Prescription parent.
     */
    public function prescription()
    {
        return $this->belongsTo(Prescription::class);
    }

    /**
     * Relationship with precise brand information.
     */
    public function medicineBrand()
    {
        return $this->belongsTo(MedicineBrand::class);
    }
}

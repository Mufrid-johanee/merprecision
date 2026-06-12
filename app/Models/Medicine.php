<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class Medicine extends Model
{
    use HasFactory;

    protected $fillable = [
        'generic_name',
        'drug_class',
        'indications',
        'contraindications',
        'dosage_adult',
        'dosage_pediatric',
        'side_effects',
        'precautions',
        'storage',
        'pregnancy_category',
        'lactation_safe',
        'atc_code',
    ];

    protected $casts = [
        'lactation_safe' => 'boolean',
    ];

    public $timestamps = false;

    /**
     * Relationship with brands.
     */
    public function brands()
    {
        return $this->hasMany(MedicineBrand::class);
    }

}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
class MedicineBrand extends Model
{
    use HasFactory;

    protected $fillable = [
        'medicine_id',
        'brand_name',
        'dosage_form',
        'strength',
        'manufacturer',
        'pack_size',
        'price_bdt',
        'is_otc',
        'is_available',
    ];

    protected $casts = [
        'price_bdt' => 'decimal:2',
        'is_otc' => 'boolean',
        'is_available' => 'boolean',
    ];

    public $timestamps = false;

    /**
     * Relationship with generic medicine.
     */
    public function medicine()
    {
        return $this->belongsTo(Medicine::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PharmacyOrderItem extends Model
{
    protected $fillable = [
        'pharmacy_order_id',
        'medicine_brand_id',
        'medicine_name',
        'generic_name',
        'strength',
        'form',
        'quantity',
        'unit_price_bdt',
        'line_total_bdt',
    ];

    protected $casts = [
        'unit_price_bdt' => 'decimal:2',
        'line_total_bdt' => 'decimal:2',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(PharmacyOrder::class, 'pharmacy_order_id');
    }

    public function medicineBrand(): BelongsTo
    {
        return $this->belongsTo(MedicineBrand::class);
    }
}

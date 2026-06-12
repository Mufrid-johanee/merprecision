<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CartItem extends Model
{
    protected $fillable = [
        'cart_id',
        'medicine_brand_id',
        'quantity',
        'price_at_addition',
    ];

    protected $casts = [
        'price_at_addition' => 'decimal:2',
    ];

    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    public function medicineBrand(): BelongsTo
    {
        return $this->belongsTo(MedicineBrand::class);
    }
}

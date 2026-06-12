<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'appointment_id',
        'amount',
        'gateway', // bkash, nagad
        'status', // pending, completed, refunded, failed
    ];

    protected $casts = [
        'amount' => 'decimal:2',
    ];

    /**
     * Relationship with appointment record.
     */
    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }
}

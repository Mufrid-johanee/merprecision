<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ConsultationMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'session_id',
        'sender_id',
        'message',
    ];

    /**
     * Relationship back to room session.
     */
    public function session()
    {
        return $this->belongsTo(ConsultationSession::class, 'session_id');
    }

    /**
     * Relationship with sender user.
     */
    public function sender()
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}

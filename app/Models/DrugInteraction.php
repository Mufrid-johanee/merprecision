<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DrugInteraction extends Model
{
    protected $fillable = [
        'drug_a',
        'drug_b',
        'severity',
        'effect_description',
    ];
}

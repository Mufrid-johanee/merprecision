<?php

namespace App\Events;

use App\Models\Patient;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PatientRegistered
{
    use Dispatchable, SerializesModels;

    public function __construct(public Patient $patient) {}

    public function toArray(): array
    {
        return ['patient_id' => $this->patient->id];
    }
}

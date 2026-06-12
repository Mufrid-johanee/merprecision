<?php

namespace App\Events;

use App\Models\Doctor;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class DoctorRegistered
{
    use Dispatchable, SerializesModels;

    public function __construct(public Doctor $doctor) {}

    public function toArray(): array
    {
        return ['doctor_id' => $this->doctor->id];
    }
}

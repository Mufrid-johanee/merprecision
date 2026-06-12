<?php

namespace App\Events;

use App\Models\Doctor;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class DoctorRejected
{
    use Dispatchable, SerializesModels;

    public function __construct(public Doctor $doctor, public string $reason) {}

    public function toArray(): array
    {
        return ['doctor_id' => $this->doctor->id, 'reason' => $this->reason];
    }
}

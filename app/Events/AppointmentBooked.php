<?php

namespace App\Events;

use App\Models\Appointment;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AppointmentBooked implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Appointment $appointment)
    {
        $this->appointment->loadMissing(['patient', 'doctor']);
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('doctor.' . $this->appointment->doctor_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'AppointmentBooked';
    }

    public function broadcastWith(): array
    {
        return [
            'appointment_id' => $this->appointment->id,
            'patient_name' => $this->appointment->patient?->name ?? 'Patient',
            'date' => $this->appointment->date?->toDateString(),
            'start_time' => substr((string) $this->appointment->start_time, 0, 5),
            'end_time' => substr((string) $this->appointment->end_time, 0, 5),
            'reason' => $this->appointment->reason ?? 'Telemedicine consultation',
        ];
    }
}

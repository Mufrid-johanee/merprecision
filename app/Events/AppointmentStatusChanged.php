<?php

namespace App\Events;

use App\Models\Appointment;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AppointmentStatusChanged implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Appointment $appointment,
        public string $status
    ) {
        $this->appointment->loadMissing(['patient', 'doctor']);
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('patient.' . $this->appointment->patient_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'AppointmentStatusChanged';
    }

    public function broadcastWith(): array
    {
        return [
            'appointment_id' => $this->appointment->id,
            'status' => $this->status,
            'doctor_name' => $this->appointment->doctor?->name ?? 'Doctor',
            'date' => $this->appointment->date?->toDateString(),
            'start_time' => substr((string) $this->appointment->start_time, 0, 5),
        ];
    }
}

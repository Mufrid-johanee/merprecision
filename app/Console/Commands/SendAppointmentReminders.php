<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Appointment;
use App\Jobs\SendAppointmentReminder;
use Carbon\Carbon;

class SendAppointmentReminders extends Command
{
    protected $signature = 'reminders:send-appointments';
    protected $description = 'Scans appointments starting in the next 15 minutes and dispatches reminder SMS';

    public function handle(): void
    {
        $targetTime = Carbon::now('Asia/Dhaka')->addMinutes(15);
        
        $appointments = Appointment::where('status', 'confirmed')
            ->where('date', $targetTime->toDateString())
            ->where('start_time', '>=', $targetTime->copy()->subMinutes(5)->toTimeString())
            ->where('start_time', '<=', $targetTime->copy()->addMinutes(5)->toTimeString())
            ->get();

        if ($appointments->isEmpty()) {
            $this->info('No appointments starting in 15 minutes.');
            return;
        }

        foreach ($appointments as $appointment) {
            SendAppointmentReminder::dispatch($appointment);
            $this->info("Dispatched reminder job for appointment #{$appointment->id}");
        }
    }
}

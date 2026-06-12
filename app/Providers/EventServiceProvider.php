<?php

namespace App\Providers;

use App\Events\AppointmentBooked;
use App\Events\AppointmentCancelled;
use App\Events\DoctorApproved;
use App\Events\DoctorRegistered;
use App\Events\DoctorRejected;
use App\Events\OTPSent;
use App\Events\PatientRegistered;
use App\Events\PrescriptionCreated;
use App\Listeners\GeneratePrescriptionPdfListener;
use App\Listeners\LogDomainEvent;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        PatientRegistered::class => [LogDomainEvent::class],
        DoctorRegistered::class => [LogDomainEvent::class],
        OTPSent::class => [LogDomainEvent::class],
        AppointmentBooked::class => [LogDomainEvent::class],
        AppointmentCancelled::class => [LogDomainEvent::class],
        PrescriptionCreated::class => [LogDomainEvent::class, GeneratePrescriptionPdfListener::class],
        DoctorApproved::class => [LogDomainEvent::class],
        DoctorRejected::class => [LogDomainEvent::class],
    ];

    public function shouldDiscoverEvents(): bool
    {
        return false;
    }
}

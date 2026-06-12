<?php

namespace App\Listeners;

use App\Events\PrescriptionCreated;
use App\Jobs\GeneratePrescriptionPDF;

class GeneratePrescriptionPdfListener
{
    public function handle(PrescriptionCreated $event): void
    {
        GeneratePrescriptionPDF::dispatch($event->prescription);
    }
}

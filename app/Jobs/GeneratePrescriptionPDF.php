<?php

namespace App\Jobs;

use App\Models\Prescription;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class GeneratePrescriptionPDF implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public Prescription $prescription) {}

    public function handle(): void
    {
        $path = "prescriptions/prescription-{$this->prescription->id}.pdf";
        Storage::disk('local')->put($path, '%PDF-1.4 placeholder');
        Log::info('prescription_pdf_generated', ['prescription_id' => $this->prescription->id, 'path' => $path]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Prescription;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class PrescriptionDownloadController extends Controller
{
    public function __invoke(Request $request, Prescription $prescription)
    {
        if (!$request->hasValidSignature()) {
            abort(403, 'Invalid or expired link.');
        }

        $prescription->load(['patient', 'doctor', 'prescriptionMedicines.medicineBrand.medicine']);

        $pdf = Pdf::loadView('pdf.prescription', ['prescription' => $prescription]);

        return $pdf->download("prescription-{$prescription->id}.pdf");
    }
}

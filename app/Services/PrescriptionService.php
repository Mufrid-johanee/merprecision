<?php

namespace App\Services;

use App\Models\Prescription;
use App\Models\Appointment;
use App\Events\PrescriptionCreated;
use App\Jobs\GeneratePrescriptionPDF;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Exception;

class PrescriptionService
{
    public function __construct(
        protected MedicineService $medicineService
    ) {}

    /**
     * Create prescription checking drug interactions and saving detail relations.
     */
    public function createPrescription(array $data): Prescription
    {
        return DB::transaction(function () use ($data) {
            $appointment = Appointment::findOrFail($data['appointment_id']);
            
            // Check drug interactions before writing to database
            if (!empty($data['medicines'])) {
                $brandIds = collect($data['medicines'])->pluck('medicine_brand_id')->toArray();
                $interactions = $this->medicineService->checkInteractionsByBrandIds($brandIds);

                $majorInteractions = collect($interactions)->filter(fn($i) => $i['severity'] === 'major');
                if ($majorInteractions->isNotEmpty() && empty($data['interaction_overrides'])) {
                    $drugs = $majorInteractions->pluck('conflict')->implode(', ');
                    throw new Exception("Major drug interactions detected. Review medicines: {$drugs}");
                }
            }

            $prescription = Prescription::create([
                'appointment_id' => $appointment->id,
                'patient_id' => $appointment->patient_id,
                'doctor_id' => $appointment->doctor_id,
                'symptoms' => $data['symptoms'] ?? null,
                'diagnosis' => $data['diagnosis'] ?? null,
                'advice' => $data['advice'] ?? null,
                'interaction_overrides' => $data['interaction_overrides'] ?? null,
                'next_followup' => $data['next_followup'] ?? null,
            ]);

            // Save details
            if (!empty($data['medicines'])) {
                foreach ($data['medicines'] as $med) {
                    $prescription->prescriptionMedicines()->create([
                        'medicine_brand_id' => $med['medicine_brand_id'],
                        'dosage' => $med['dosage'],
                        'frequency' => $med['frequency'] ?? null,
                        'duration' => $med['duration'],
                        'instructions' => $med['instructions'] ?? null,
                    ]);
                }
            }

            $appointment->update(['status' => 'completed']);

            // Dispatches event to launch PDF generation background worker
            event(new PrescriptionCreated($prescription));

            return $prescription;
        });
    }

    /**
     * Generate shareable signed link valid for 7 days.
     */
    public function getShareableLink(int $prescriptionId): string
    {
        return URL::temporarySignedRoute(
            'prescriptions.download',
            now()->addDays(7),
            ['prescription' => $prescriptionId]
        );
    }
}

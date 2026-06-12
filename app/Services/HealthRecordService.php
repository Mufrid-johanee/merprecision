<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\PatientHealthRecord;
use App\Models\PatientVitalsLog;
use Exception;

class HealthRecordService
{
    public function listGroupedForPatient(int $patientId): array
    {
        $records = PatientHealthRecord::where('patient_id', $patientId)
            ->orderByDesc('recorded_date')
            ->orderByDesc('created_at')
            ->get();

        $grouped = [];
        foreach ($records as $record) {
            $grouped[$record->record_type][] = $this->formatRecord($record);
        }

        return $grouped;
    }

    public function createRecord(int $patientId, array $data): array
    {
        $record = PatientHealthRecord::create([
            'patient_id' => $patientId,
            'record_type' => $data['record_type'],
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'recorded_date' => $data['recorded_date'] ?? now()->toDateString(),
        ]);

        return $this->formatRecord($record);
    }

    public function deleteRecord(int $patientId, int $recordId): void
    {
        $record = PatientHealthRecord::where('patient_id', $patientId)->find($recordId);
        if (!$record) {
            throw new Exception('Health record not found.');
        }
        $record->delete();
    }

    public function logVitals(int $patientId, array $data): array
    {
        $log = PatientVitalsLog::create([
            'patient_id' => $patientId,
            'heart_rate' => $data['heart_rate'] ?? null,
            'blood_pressure' => $data['blood_pressure'] ?? null,
            'glucose_level' => $data['glucose_level'] ?? null,
            'weight_kg' => $data['weight_kg'] ?? null,
            'height_cm' => $data['height_cm'] ?? null,
            'notes' => $data['notes'] ?? null,
            'logged_at' => $data['logged_at'] ?? now(),
        ]);

        return $this->formatVitals($log);
    }

    public function vitalsHistory(int $patientId, int $limit = 30): array
    {
        return PatientVitalsLog::where('patient_id', $patientId)
            ->orderByDesc('logged_at')
            ->limit($limit)
            ->get()
            ->map(fn (PatientVitalsLog $v) => $this->formatVitals($v))
            ->all();
    }

    public function doctorCanAccessPatient(int $doctorId, int $patientId): bool
    {
        return Appointment::where('doctor_id', $doctorId)
            ->where('patient_id', $patientId)
            ->where('status', '!=', 'cancelled')
            ->exists();
    }

    protected function formatRecord(PatientHealthRecord $record): array
    {
        return [
            'id' => $record->id,
            'record_type' => $record->record_type,
            'title' => $record->title,
            'description' => $record->description,
            'recorded_date' => $record->recorded_date?->toDateString(),
            'created_at' => $record->created_at?->toDateTimeString(),
        ];
    }

    protected function formatVitals(PatientVitalsLog $log): array
    {
        return [
            'id' => $log->id,
            'heart_rate' => $log->heart_rate,
            'blood_pressure' => $log->blood_pressure,
            'glucose_level' => $log->glucose_level !== null ? (float) $log->glucose_level : null,
            'weight_kg' => $log->weight_kg !== null ? (float) $log->weight_kg : null,
            'height_cm' => $log->height_cm !== null ? (float) $log->height_cm : null,
            'notes' => $log->notes,
            'logged_at' => $log->logged_at?->toDateTimeString(),
        ];
    }
}

<?php

namespace App\Console\Commands;

use App\Models\Medicine;
use App\Models\MedicineBrand;
use Illuminate\Console\Command;

class ImportMedicinesFromCSV extends Command
{
    protected $signature = 'medicines:import {path : Path to CSV file relative to project root or absolute}';

    protected $description = 'Import medicines from CSV (generic_name, generic_name_bangla, drug_class, brand_name, manufacturer, strength, price)';

    public function handle(): int
    {
        $path = $this->argument('path');
        if (! str_starts_with($path, DIRECTORY_SEPARATOR) && ! preg_match('/^[A-Za-z]:\\\\/', $path)) {
            $path = base_path($path);
        }

        if (! is_file($path)) {
            $this->error("File not found: {$path}");
            return self::FAILURE;
        }

        $handle = fopen($path, 'r');
        if ($handle === false) {
            $this->error('Could not open CSV file.');
            return self::FAILURE;
        }

        $header = fgetcsv($handle);
        if (!$header) {
            $this->error('CSV is empty.');
            fclose($handle);
            return self::FAILURE;
        }

        $header = array_map(fn ($h) => strtolower(trim($h)), $header);
        $imported = 0;
        $skipped = 0;

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) < count($header)) {
                $skipped++;
                continue;
            }

            $data = array_combine($header, array_map('trim', $row));
            $generic = $data['generic_name'] ?? null;
            $brand = $data['brand_name'] ?? null;

            if (!$generic || !$brand) {
                $skipped++;
                continue;
            }

            $medicine = Medicine::updateOrCreate(
                ['generic_name' => $generic],
                [
                    'generic_name_bangla' => $data['generic_name_bangla'] ?? null,
                    'drug_class' => $data['drug_class'] ?? 'General',
                    'drug_class_bangla' => $data['drug_class_bangla'] ?? null,
                    'description_bangla' => $data['description_bangla'] ?? null,
                    'indications' => $data['indications'] ?? 'As directed by physician.',
                    'contraindications' => $data['contraindications'] ?? 'Hypersensitivity.',
                    'dosage_adult' => $data['dosage_adult'] ?? 'As prescribed.',
                    'side_effects' => $data['side_effects'] ?? 'See package insert.',
                    'precautions' => $data['precautions'] ?? 'Medical supervision advised.',
                    'storage' => $data['storage_instructions_bangla'] ?? $data['storage'] ?? 'Below 30°C.',
                ]
            );

            MedicineBrand::updateOrCreate(
                [
                    'medicine_id' => $medicine->id,
                    'brand_name' => $brand,
                    'strength' => $data['strength'] ?? 'N/A',
                ],
                [
                    'manufacturer' => $data['manufacturer'] ?? 'Unknown',
                    'dosage_form' => $data['available_forms'] ?? $data['form'] ?? 'Tablet',
                    'price_bdt' => (float) ($data['price_bdt'] ?? $data['price'] ?? 0),
                    'is_otc' => filter_var($data['otc_status'] ?? 'true', FILTER_VALIDATE_BOOLEAN),
                    'is_available' => true,
                    'pack_size' => $data['pack_size'] ?? 'N/A',
                ]
            );

            $imported++;
            if ($imported % 500 === 0) {
                $this->info("Imported {$imported} rows…");
            }
        }

        fclose($handle);
        $this->info("Done. Imported: {$imported}, skipped: {$skipped}.");

        return self::SUCCESS;
    }
}

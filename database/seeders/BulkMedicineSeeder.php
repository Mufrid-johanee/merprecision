<?php

namespace Database\Seeders;

use App\Models\Medicine;
use App\Models\MedicineBrand;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class BulkMedicineSeeder extends Seeder
{
    private const CHUNK_SIZE = 500;

    public function run(): void
    {
        $path = database_path('seeders/data/medicines_bulk.json');
        if (!is_file($path)) {
            $this->command?->warn('medicines_bulk.json not found — run: node scripts/generate-medicine-catalog.mjs');
            return;
        }

        $raw = file_get_contents($path);
        $catalog = json_decode($raw, true);
        if (!is_array($catalog['generics'] ?? null)) {
            $this->command?->error('Invalid medicines_bulk.json format');
            return;
        }

        $this->command?->info('Seeding bulk medicine catalog (' . count($catalog['generics']) . ' generics)...');

        DB::transaction(function () use ($catalog) {
            foreach ($catalog['generics'] as $generic) {
                $brands = $generic['brands'] ?? [];
                unset($generic['brands']);

                $medicine = Medicine::updateOrCreate(
                    ['generic_name' => $generic['generic_name']],
                    $generic
                );

                foreach (array_chunk($brands, self::CHUNK_SIZE) as $brandChunk) {
                    foreach ($brandChunk as $brand) {
                        MedicineBrand::updateOrCreate(
                            [
                                'medicine_id' => $medicine->id,
                                'brand_name' => $brand['brand_name'],
                                'strength' => $brand['strength'],
                            ],
                            array_merge($brand, [
                                'medicine_id' => $medicine->id,
                                'is_otc' => $brand['is_otc'] ?? true,
                                'is_available' => true,
                            ])
                        );
                    }
                }
            }
        });

        $brandCount = MedicineBrand::count();
        $genericCount = Medicine::count();
        $this->command?->info("Bulk seed complete: {$genericCount} generics, {$brandCount} brands.");
    }
}

<?php

namespace Database\Seeders;

use App\Models\Medicine;
use App\Models\MedicineBrand;
use Illuminate\Database\Seeder;

class MedicineSeeder extends Seeder
{
    public function run(): void
    {
        $generics = $this->loadCatalogGenerics();

        if (empty($generics)) {
            $this->command?->warn('Catalog files missing or empty — using built-in sample medicines.');
            $generics = $this->fallbackSamples();
        }

        $this->seedGenerics($generics);

        if (Medicine::count() === 0) {
            $this->command?->warn('No medicines persisted — seeding fallback samples.');
            $this->seedGenerics($this->fallbackSamples());
        }

        $this->command?->info('MedicineSeeder: ' . Medicine::count() . ' generics, ' . MedicineBrand::count() . ' brands.');
    }

    protected function loadCatalogGenerics(): array
    {
        $primary = database_path('seeders/data/dims_catalog.php');
        $extended = database_path('seeders/data/dims_catalog_extended.php');

        if (!is_file($primary)) {
            return [];
        }

        $catalog = require $primary;
        $generics = $catalog['generics'] ?? [];

        if (is_file($extended)) {
            $extra = require $extended;
            $generics = array_merge($generics, $extra['generics'] ?? []);
        }

        return $generics;
    }

    protected function seedGenerics(array $generics): void
    {
        foreach ($generics as $generic) {
            if (empty($generic['generic_name']) || empty($generic['brands'])) {
                continue;
            }

            $brands = $generic['brands'];
            unset($generic['brands']);

            $medicine = Medicine::updateOrCreate(
                ['generic_name' => $generic['generic_name']],
                $generic
            );

            foreach ($brands as $brand) {
                MedicineBrand::updateOrCreate(
                    [
                        'medicine_id' => $medicine->id,
                        'brand_name' => $brand['brand_name'],
                        'strength' => $brand['strength'] ?? null,
                    ],
                    array_merge($brand, [
                        'medicine_id' => $medicine->id,
                        'is_otc' => $brand['is_otc'] ?? true,
                        'is_available' => $brand['is_available'] ?? true,
                    ])
                );
            }
        }
    }

    /**
     * Minimum catalog when dims_catalog.php is unavailable or DB seed failed.
     */
    protected function fallbackSamples(): array
    {
        $rows = [
            ['Paracetamol', 'Analgesic', 'Napa', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.', 12],
            ['Paracetamol', 'Analgesic', 'Ace', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.', 10],
            ['Amoxicillin', 'Antibiotic', 'Moxacil', '500mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.', 84],
            ['Amoxicillin', 'Antibiotic', 'Fimoxyl', '250mg', 'Capsule', 'Square Pharmaceuticals PLC.', 52],
            ['Metformin', 'Antidiabetic', 'Glucophage', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.', 45],
            ['Metformin', 'Antidiabetic', 'Metformin', '850mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.', 55],
            ['Omeprazole', 'Gastrointestinal', 'Oseca', '20mg', 'Capsule', 'Square Pharmaceuticals PLC.', 70],
            ['Omeprazole', 'Gastrointestinal', 'Maxpro', '20mg', 'Capsule', 'Renata Limited', 65],
            ['Losartan', 'Antihypertensive', 'Ostan', '50mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.', 90],
            ['Losartan', 'Antihypertensive', 'Angilock', '50mg', 'Tablet', 'Healthcare Pharmaceuticals Ltd.', 85],
            ['Atorvastatin', 'Cardiovascular', 'Atova', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.', 120],
            ['Atorvastatin', 'Cardiovascular', 'Statin', '20mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.', 150],
            ['Salbutamol', 'Respiratory', 'Ventolin', '100mcg', 'Inhaler', 'GlaxoSmithKline Bangladesh Ltd.', 350],
            ['Salbutamol', 'Respiratory', 'Salbutamol', '2mg', 'Tablet', 'Opsonin Pharma Ltd.', 25],
            ['Cetirizine', 'Antihistamine', 'Cetirizine', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.', 30],
            ['Cetirizine', 'Antihistamine', 'Alerid', '10mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.', 28],
            ['Azithromycin', 'Antibiotic', 'Azithrocin', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.', 110],
            ['Azithromycin', 'Antibiotic', 'Zimax', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.', 105],
            ['Ibuprofen', 'NSAID', 'Brufen', '400mg', 'Tablet', 'Abbott Laboratories Ltd.', 40],
            ['Ibuprofen', 'NSAID', 'Ibuprofen', '200mg', 'Tablet', 'Acme Laboratories Ltd.', 20],
            ['Amlodipine', 'Antihypertensive', 'Amlodipine', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.', 60],
            ['Amlodipine', 'Antihypertensive', 'Amlovas', '5mg', 'Tablet', 'Healthcare Pharmaceuticals Ltd.', 58],
        ];

        $generics = [];
        foreach ($rows as [$genericName, $category, $brandName, $strength, $form, $manufacturer, $price]) {
            if (!isset($generics[$genericName])) {
                $generics[$genericName] = [
                    'generic_name' => $genericName,
                    'drug_class' => $category,
                    'indications' => "Used for conditions related to {$category}.",
                    'brands' => [],
                ];
            }

            $generics[$genericName]['brands'][] = [
                'brand_name' => $brandName,
                'generic_name' => $genericName,
                'manufacturer' => $manufacturer,
                'strength' => $strength,
                'dosage_form' => $form,
                'price_bdt' => $price,
                'category' => $category,
                'is_available' => true,
                'is_otc' => true,
            ];
        }

        return array_values($generics);
    }
}

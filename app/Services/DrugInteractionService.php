<?php

namespace App\Services;

use App\Models\DrugInteraction;
use Illuminate\Support\Collection;

class DrugInteractionService
{
    public function checkPair(string $drugA, string $drugB): ?array
    {
        $a = $this->normalize($drugA);
        $b = $this->normalize($drugB);

        if ($a === $b) {
            return null;
        }

        if ($a > $b) {
            [$a, $b] = [$b, $a];
        }

        $row = DrugInteraction::where('drug_a', $a)->where('drug_b', $b)->first();
        if (!$row) {
            $row = DrugInteraction::where(function ($q) use ($a, $b) {
                $q->where('drug_a', 'like', "%{$a}%")->where('drug_b', 'like', "%{$b}%");
            })->orWhere(function ($q) use ($a, $b) {
                $q->where('drug_a', 'like', "%{$b}%")->where('drug_b', 'like', "%{$a}%");
            })->first();
        }

        if (!$row) {
            return null;
        }

        return [
            'drug_a' => $drugA,
            'drug_b' => $drugB,
            'severity' => $row->severity,
            'effect_description' => $row->effect_description,
        ];
    }

    public function checkAgainstList(string $newDrug, array $existingDrugs): array
    {
        $found = [];
        foreach ($existingDrugs as $existing) {
            $hit = $this->checkPair($newDrug, $existing);
            if ($hit) {
                $found[] = $hit;
            }
        }

        return $found;
    }

    protected function normalize(string $name): string
    {
        return strtolower(trim($name));
    }
}

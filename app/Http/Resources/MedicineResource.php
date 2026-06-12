<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MedicineResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'generic_name' => $this->generic_name,
            'drug_class' => $this->drug_class,
            'indications' => $this->indications,
            'contraindications' => $this->contraindications,
            'dosage_adult' => $this->dosage_adult,
            'dosage_pediatric' => $this->dosage_pediatric,
            'side_effects' => $this->side_effects,
            'precautions' => $this->precautions,
            'storage' => $this->storage,
            'pregnancy_category' => $this->pregnancy_category,
            'lactation_safe' => $this->lactation_safe,
            'atc_code' => $this->atc_code,
            'brands' => MedicineBrandResource::collection($this->whenLoaded('brands')),
            'interactions' => $this->when(
                $this->relationLoaded('interactionPairs'),
                fn () => $this->interactionPairs
            ),
        ];
    }
}

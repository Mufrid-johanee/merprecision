<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MedicineBrandResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'brand_name' => $this->brand_name,
            'dosage_form' => $this->dosage_form,
            'strength' => $this->strength,
            'manufacturer' => $this->manufacturer,
            'pack_size' => $this->pack_size,
            'price_bdt' => $this->price_bdt,
            'is_otc' => $this->is_otc,
            'is_available' => $this->is_available,
            'medicine' => $this->whenLoaded('medicine', fn () => new MedicineResource($this->medicine)),
        ];
    }
}

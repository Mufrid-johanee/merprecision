<?php

namespace App\Services;

use App\Models\Medicine;
use App\Models\MedicineBrand;
use Illuminate\Support\Collection;

class MedicineService
{
    public function __construct(
        protected DrugInteractionService $drugInteractionService
    ) {}

  /**
   * DIMS unified search: brand name, generic, manufacturer, drug class.
   */
  public function search(string $query, ?string $drugClass = null, int $limit = 30): Collection
  {
    return MedicineBrand::query()
      ->with(['medicine'])
      ->where('is_available', true)
      ->where(function ($q) use ($query) {
        $q->where('brand_name', 'like', "%{$query}%")
          ->orWhere('manufacturer', 'like', "%{$query}%")
          ->orWhere('dosage_form', 'like', "%{$query}%")
          ->orWhereHas('medicine', function ($mq) use ($query) {
            $mq->where('generic_name', 'like', "%{$query}%")
              ->orWhere('drug_class', 'like', "%{$query}%")
              ->orWhere('atc_code', 'like', "%{$query}%");
          });
      })
      ->when($drugClass, fn ($q) => $q->whereHas('medicine', fn ($mq) => $mq->where('drug_class', 'like', "%{$drugClass}%")))
      ->orderBy('brand_name')
      ->limit($limit)
      ->get();
  }

  /**
   * Paginated unified search: generic, brand, or drug class.
   */
  public function searchPaginated(
    string $query,
    string $type = 'all',
    ?string $drugClass = null,
    int $page = 1,
    int $perPage = 20
  ): array {
    if ($type === 'generic') {
      $paginator = Medicine::query()
        ->withCount('brands')
        ->where(function ($q) use ($query) {
          $q->where('generic_name', 'like', "%{$query}%")
            ->orWhere('drug_class', 'like', "%{$query}%");
        })
        ->when($drugClass, fn ($q) => $q->where('drug_class', 'like', "%{$drugClass}%"))
        ->orderBy('generic_name')
        ->paginate($perPage, ['*'], 'page', $page);

      return [
        'medicines' => collect($paginator->items())->map(fn (Medicine $m) => [
          'id' => $m->id,
          'type' => 'generic',
          'generic_name' => $m->generic_name,
          'drug_class' => $m->drug_class,
          'brand_count' => $m->brands_count,
        ])->values(),
        'pagination' => [
          'current_page' => $paginator->currentPage(),
          'total' => $paginator->total(),
          'per_page' => $paginator->perPage(),
          'last_page' => $paginator->lastPage(),
        ],
      ];
    }

    if ($type === 'class') {
      $paginator = Medicine::query()
        ->select('drug_class')
        ->where('drug_class', 'like', "%{$query}%")
        ->distinct()
        ->orderBy('drug_class')
        ->paginate($perPage, ['drug_class'], 'page', $page);

      return [
        'medicines' => collect($paginator->items())->map(fn ($row) => [
          'type' => 'class',
          'drug_class' => $row->drug_class,
        ])->values(),
        'pagination' => [
          'current_page' => $paginator->currentPage(),
          'total' => $paginator->total(),
          'per_page' => $paginator->perPage(),
          'last_page' => $paginator->lastPage(),
        ],
      ];
    }

    $paginator = MedicineBrand::query()
      ->with('medicine')
      ->where('is_available', true)
      ->where(function ($q) use ($query) {
        $q->where('brand_name', 'like', "%{$query}%")
          ->orWhere('manufacturer', 'like', "%{$query}%")
          ->orWhereHas('medicine', function ($mq) use ($query) {
            $mq->where('generic_name', 'like', "%{$query}%")
              ->orWhere('drug_class', 'like', "%{$query}%");
          });
      })
      ->when($drugClass, fn ($q) => $q->whereHas('medicine', fn ($mq) => $mq->where('drug_class', 'like', "%{$drugClass}%")))
      ->orderBy('brand_name')
      ->paginate($perPage, ['*'], 'page', $page);

    return [
      'medicines' => collect($paginator->items())->map(fn (MedicineBrand $b) => [
        'id' => $b->id,
        'type' => 'brand',
        'brand_name' => $b->brand_name,
        'generic_name' => $b->medicine?->generic_name,
        'drug_class' => $b->medicine?->drug_class,
        'strength' => $b->strength,
        'manufacturer' => $b->manufacturer,
        'price_bdt' => (float) ($b->price_bdt ?? 0),
        'is_otc' => (bool) $b->is_otc,
      ])->values(),
      'pagination' => [
        'current_page' => $paginator->currentPage(),
        'total' => $paginator->total(),
        'per_page' => $paginator->perPage(),
        'last_page' => $paginator->lastPage(),
      ],
    ];
  }

  public function searchGenerics(string $query, int $limit = 20): Collection
  {
    return Medicine::query()
      ->where('generic_name', 'like', "%{$query}%")
      ->orWhere('drug_class', 'like', "%{$query}%")
      ->withCount('brands')
      ->orderBy('generic_name')
      ->limit($limit)
      ->get();
  }

  public function getBrandDetail(int $brandId): ?MedicineBrand
  {
    return MedicineBrand::with(['medicine.brands'])->find($brandId);
  }

  public function getGenericDetail(int $medicineId): ?Medicine
  {
    $medicine = Medicine::with(['brands'])->find($medicineId);
    if (!$medicine) {
      return null;
    }

    $medicine->setRelation(
      'interactionPairs',
      $this->getInteractionsForMedicine($medicine->generic_name)
    );

    return $medicine;
  }

  public function listDrugClasses(): array
  {
    return Medicine::query()
      ->select('drug_class')
      ->distinct()
      ->whereNotNull('drug_class')
      ->orderBy('drug_class')
      ->pluck('drug_class')
      ->toArray();
  }

  public function getByDrugClass(string $drugClass): Collection
  {
    return Medicine::query()
      ->where('drug_class', 'like', "%{$drugClass}%")
      ->with(['brands' => fn ($q) => $q->where('is_available', true)])
      ->orderBy('generic_name')
      ->get();
  }

  public function getAlternativeBrands(int $brandId): Collection
  {
    $brand = MedicineBrand::find($brandId);
    if (!$brand) {
      return collect();
    }

    return MedicineBrand::query()
      ->where('medicine_id', $brand->medicine_id)
      ->where('id', '!=', $brandId)
      ->where('is_available', true)
      ->orderBy('brand_name')
      ->get();
  }

  public function checkInteractionsByBrandIds(array $brandIds): array
  {
    $brands = MedicineBrand::with('medicine')->whereIn('id', $brandIds)->get();
    $generics = $brands->map(fn ($b) => $b->medicine?->generic_name)->filter()->unique()->values();

    if ($generics->count() < 2) {
      return [];
    }

    $results = [];
    $genericList = $generics->all();

    for ($i = 0; $i < count($genericList); $i++) {
      for ($j = $i + 1; $j < count($genericList); $j++) {
        $hit = $this->drugInteractionService->checkPair($genericList[$i], $genericList[$j]);
        if (!$hit) {
          continue;
        }
        $severity = $this->normalizeSeverity($hit['severity']);
        $results[] = [
          'severity' => $severity,
          'conflict' => "{$hit['drug_a']} + {$hit['drug_b']}",
          'brands' => [],
          'description' => $hit['effect_description'],
          'recommendation' => $this->severityRecommendation($severity),
        ];
      }
    }

    return $results;
  }

  /**
   * Validate a prescription draft (multiple brand line items).
   */
  public function validatePrescription(array $items): array
  {
    $brandIds = collect($items)->pluck('medicine_brand_id')->filter()->unique()->values()->toArray();
    $interactions = $this->checkInteractionsByBrandIds($brandIds);

    $major = collect($interactions)->where('severity', 'major');
    $moderate = collect($interactions)->where('severity', 'moderate');

    return [
      'safe' => $major->isEmpty(),
      'can_prescribe' => $major->isEmpty(),
      'interactions' => $interactions,
      'summary' => [
        'major_count' => $major->count(),
        'moderate_count' => $moderate->count(),
        'minor_count' => collect($interactions)->where('severity', 'minor')->count(),
      ],
    ];
  }

  protected function getInteractionsForMedicine(string $genericName): array
  {
    $all = \App\Models\DrugInteraction::query()
      ->where('drug_a', 'like', '%' . strtolower($genericName) . '%')
      ->orWhere('drug_b', 'like', '%' . strtolower($genericName) . '%')
      ->get();

    return $all->map(function ($ix) use ($genericName) {
      $other = stripos($ix->drug_a, $genericName) !== false ? $ix->drug_b : $ix->drug_a;
      return [
        'severity' => $this->normalizeSeverity($ix->severity),
        'with_generic' => $other,
        'description' => $ix->effect_description,
      ];
    })->toArray();
  }

  protected function normalizeSeverity(string $severity): string
  {
    return match (strtoupper($severity)) {
      'HIGH' => 'major',
      'MEDIUM' => 'moderate',
      'LOW' => 'minor',
      default => strtolower($severity),
    };
  }

  protected function severityRecommendation(string $severity): string
  {
    return match ($severity) {
      'major', 'HIGH' => 'Avoid combination. Consider alternative therapy.',
      'moderate', 'MEDIUM' => 'Use with caution. Monitor patient closely.',
      default => 'Minor interaction. Usually acceptable with monitoring.',
    };
  }

  public function catalogStats(): array
  {
    return [
      'generics' => Medicine::count(),
      'brands' => MedicineBrand::count(),
      'interactions' => \App\Models\DrugInteraction::count(),
      'drug_classes' => Medicine::query()->distinct('drug_class')->count('drug_class'),
    ];
  }

  public function browseCatalog(?string $search = null, ?string $drugClass = null, int $page = 1, int $perPage = 48): array
  {
    $query = Medicine::query()
      ->with(['brands' => fn ($q) => $q->where('is_available', true)->orderBy('brand_name')])
      ->when($drugClass && $drugClass !== 'All', fn ($q) => $q->where('drug_class', 'like', "%{$drugClass}%"))
      ->when($search, function ($q) use ($search) {
        $q->where(function ($inner) use ($search) {
          $inner->where('generic_name', 'like', "%{$search}%")
            ->orWhere('drug_class', 'like', "%{$search}%")
            ->orWhereHas('brands', fn ($b) => $b->where('brand_name', 'like', "%{$search}%"));
        });
      })
      ->orderBy('generic_name');

    $paginator = $query->paginate($perPage, ['*'], 'page', $page);

    $items = collect($paginator->items())->map(function (Medicine $med) {
      $brands = $med->brands;
      $minPrice = $brands->min('price_bdt') ?? 0;

      return [
        'id' => $med->id,
        'generic' => $med->generic_name,
        'category' => $med->drug_class ?? 'Other',
        'generic_group' => $med->drug_class ?? 'General',
        'indications' => array_filter([$med->indications]),
        'requiresPrescription' => $brands->every(fn ($b) => !$b->is_otc),
        'variants' => $brands->map(fn ($b) => [
          'id' => $b->id,
          'brand' => $b->brand_name,
          'strength' => $b->strength,
          'form' => $b->dosage_form,
          'company' => $b->manufacturer,
          'price_bdt' => (float) ($b->price_bdt ?? 0),
        ])->values(),
        'min_price_bdt' => (float) $minPrice,
      ];
    });

    return [
      'items' => $items->values(),
      'total' => $paginator->total(),
      'page' => $paginator->currentPage(),
      'per_page' => $paginator->perPage(),
      'last_page' => $paginator->lastPage(),
    ];
  }

  public function adminListBrands(int $page = 1, int $perPage = 50, ?string $q = null): array
  {
    $query = MedicineBrand::with('medicine')->orderBy('brand_name');
    if ($q) {
      $query->where(function ($b) use ($q) {
        $b->where('brand_name', 'like', "%{$q}%")
          ->orWhere('manufacturer', 'like', "%{$q}%")
          ->orWhereHas('medicine', fn ($m) => $m->where('generic_name', 'like', "%{$q}%"));
      });
    }

    $paginator = $query->paginate($perPage, ['*'], 'page', $page);

    return [
      'items' => $paginator->items(),
      'total' => $paginator->total(),
      'page' => $paginator->currentPage(),
      'per_page' => $paginator->perPage(),
    ];
  }

  public function adminUpsertBrand(array $data, ?int $brandId = null): MedicineBrand
  {
    $medicine = Medicine::firstOrCreate(
      ['generic_name' => $data['generic']],
      [
        'drug_class' => $data['drug_class'] ?? 'General',
        'indications' => $data['indications'] ?? 'As directed by physician.',
        'contraindications' => $data['contraindications'] ?? 'Hypersensitivity.',
        'dosage_adult' => $data['dosage_adult'] ?? 'As prescribed.',
        'side_effects' => $data['side_effects'] ?? 'See package insert.',
        'precautions' => $data['precautions'] ?? 'Use with medical supervision.',
        'storage' => $data['storage'] ?? 'Below 30°C.',
        'pregnancy_category' => $data['pregnancy_category'] ?? 'C',
        'lactation_safe' => $data['lactation_safe'] ?? false,
      ]
    );

    $brandPayload = [
      'medicine_id' => $medicine->id,
      'brand_name' => $data['brand'],
      'dosage_form' => $data['form'],
      'strength' => $data['strength'],
      'manufacturer' => $data['company'],
      'pack_size' => $data['pack_size'] ?? 'N/A',
      'price_bdt' => $data['price_bdt'] ?? 0,
      'is_otc' => $data['is_otc'] ?? true,
      'is_available' => true,
    ];

    if ($brandId) {
      $brand = MedicineBrand::findOrFail($brandId);
      $brand->update($brandPayload);
      return $brand->fresh(['medicine']);
    }

    return MedicineBrand::create($brandPayload)->load('medicine');
  }

  public function adminDeleteBrand(int $brandId): void
  {
    MedicineBrand::findOrFail($brandId)->delete();
  }
}

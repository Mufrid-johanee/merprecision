<?php

namespace App\Http\Controllers\API\V1\Medicine;

use App\Http\Controllers\Controller;
use App\Http\Resources\MedicineBrandResource;
use App\Http\Resources\MedicineResource;
use App\Helpers\ApiResponse;
use App\Models\Medicine;
use App\Services\MedicineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class MedicineController extends Controller
{
    public function __construct(
        protected MedicineService $medicineService
    ) {}

    public function stats(): JsonResponse
    {
        Log::info('Medicine count: ' . Medicine::count());

        return ApiResponse::success(
            $this->medicineService->catalogStats(),
            'DIMS catalog statistics.'
        );
    }

    public function catalog(Request $request): JsonResponse
    {
        Log::info('Medicine count: ' . Medicine::count());

        $validated = $request->validate([
            'q' => 'nullable|string|max:100',
            'class' => 'nullable|string|max:100',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);

        $data = $this->medicineService->browseCatalog(
            $validated['q'] ?? null,
            $validated['class'] ?? null,
            (int) ($validated['page'] ?? 1),
            (int) ($validated['per_page'] ?? 48)
        );

        return ApiResponse::success($data, 'Medicine catalog.');
    }

    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => 'required|string|min:1',
            'drug_class' => 'nullable|string|max:100',
            'type' => 'nullable|in:brand,generic,class,all',
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
        ]);

        $type = $validated['type'] ?? 'all';
        $page = (int) ($validated['page'] ?? 1);
        $perPage = (int) ($validated['per_page'] ?? 20);

        if ($type === 'brand' && $page === 1 && ! $request->has('page')) {
            $brands = $this->medicineService->search(
                $validated['q'],
                $validated['drug_class'] ?? null
            );
            return ApiResponse::success(MedicineBrandResource::collection($brands), 'Medicine search results.');
        }

        $data = $this->medicineService->searchPaginated(
            $validated['q'],
            $type === 'all' ? 'brand' : $type,
            $validated['drug_class'] ?? null,
            $page,
            $perPage
        );

        return ApiResponse::success($data, 'Medicine search results.');
    }

    public function showBrand(int $id): JsonResponse
    {
        $brand = $this->medicineService->getBrandDetail($id);
        if (!$brand) {
            return ApiResponse::error('Brand not found.', [], 404);
        }

        $alternatives = $this->medicineService->getAlternativeBrands($id);

        return ApiResponse::success([
            'brand' => new MedicineBrandResource($brand),
            'alternatives' => MedicineBrandResource::collection($alternatives),
        ], 'Brand details.');
    }

    public function showGeneric(int $id): JsonResponse
    {
        $medicine = $this->medicineService->getGenericDetail($id);
        if (!$medicine) {
            return ApiResponse::error('Generic medicine not found.', [], 404);
        }

        return ApiResponse::success(new MedicineResource($medicine), 'Generic details (DIMS).');
    }

    public function drugClasses(): JsonResponse
    {
        return ApiResponse::success(
            $this->medicineService->listDrugClasses(),
            'Drug class list.'
        );
    }

    public function byDrugClass(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'class' => 'required|string|max:100',
        ]);

        $medicines = $this->medicineService->getByDrugClass($validated['class']);

        return ApiResponse::success(
            MedicineResource::collection($medicines),
            'Medicines by class.'
        );
    }

    public function getInteractions(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'brand_ids' => 'required|array|min:2',
            'brand_ids.*' => 'integer|exists:medicine_brands,id',
        ]);

        $interactions = $this->medicineService->checkInteractionsByBrandIds($validated['brand_ids']);

        return ApiResponse::success($interactions, 'Drug interaction check results.');
    }

    public function validatePrescription(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'medicines' => 'required|array|min:1',
            'medicines.*.medicine_brand_id' => 'required|integer|exists:medicine_brands,id',
            'medicines.*.dosage' => 'nullable|string|max:100',
            'medicines.*.duration' => 'nullable|string|max:100',
        ]);

        $result = $this->medicineService->validatePrescription($validated['medicines']);

        return ApiResponse::success($result, $result['safe']
            ? 'Prescription is safe.'
            : 'Major drug interaction detected.');
    }
}

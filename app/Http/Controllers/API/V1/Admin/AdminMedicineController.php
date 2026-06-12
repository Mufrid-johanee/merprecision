<?php

namespace App\Http\Controllers\API\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\MedicineBrandResource;
use App\Helpers\ApiResponse;
use App\Services\MedicineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminMedicineController extends Controller
{
    public function __construct(
        protected MedicineService $medicineService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
            'q' => 'nullable|string|max:100',
        ]);

        $result = $this->medicineService->adminListBrands(
            (int) ($validated['page'] ?? 1),
            (int) ($validated['per_page'] ?? 50),
            $validated['q'] ?? null
        );

        return ApiResponse::success([
            'items' => MedicineBrandResource::collection(collect($result['items'])),
            'total' => $result['total'],
            'page' => $result['page'],
            'per_page' => $result['per_page'],
            'stats' => $this->medicineService->catalogStats(),
        ], 'Medicine catalog.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $brand = $this->medicineService->adminUpsertBrand($validated);

        return ApiResponse::success(new MedicineBrandResource($brand), 'Medicine added.', 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $this->validatePayload($request);
        $brand = $this->medicineService->adminUpsertBrand($validated, $id);

        return ApiResponse::success(new MedicineBrandResource($brand), 'Medicine updated.');
    }

    public function destroy(int $id): JsonResponse
    {
        $this->medicineService->adminDeleteBrand($id);
        return ApiResponse::success([], 'Medicine removed.');
    }

    protected function validatePayload(Request $request): array
    {
        return $request->validate([
            'brand' => 'required|string|max:150',
            'generic' => 'required|string|max:150',
            'strength' => 'required|string|max:50',
            'form' => 'required|string|max:50',
            'company' => 'required|string|max:150',
            'drug_class' => 'nullable|string|max:100',
            'indications' => 'nullable|string',
            'price_bdt' => 'nullable|numeric|min:0',
            'pack_size' => 'nullable|string|max:50',
        ]);
    }
}

<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Helpers\ApiResponse;
use App\Services\DrugInteractionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DrugInteractionController extends Controller
{
    public function __construct(
        protected DrugInteractionService $drugInteractionService
    ) {}

    public function check(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'drug_a' => 'required|string|max:120',
            'drug_b' => 'nullable|string|max:120',
            'existing' => 'nullable|array',
            'existing.*' => 'string|max:120',
        ]);

        if (!empty($validated['existing'])) {
            $interactions = $this->drugInteractionService->checkAgainstList(
                $validated['drug_a'],
                $validated['existing']
            );

            return ApiResponse::success([
                'interactions' => $interactions,
                'has_interaction' => count($interactions) > 0,
            ], 'Interaction check complete.');
        }

        if (empty($validated['drug_b'])) {
            return ApiResponse::error('drug_b or existing[] is required.', [], 422);
        }

        $hit = $this->drugInteractionService->checkPair($validated['drug_a'], $validated['drug_b']);

        return ApiResponse::success([
            'interaction' => $hit,
            'has_interaction' => $hit !== null,
        ], 'Interaction check complete.');
    }
}

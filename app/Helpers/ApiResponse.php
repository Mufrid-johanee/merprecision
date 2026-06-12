<?php

namespace App\Helpers;

use Illuminate\Http\JsonResponse;

class ApiResponse
{
    /**
     * Standard success JSON response wrapper.
     */
    public static function success(mixed $data = [], string $message = 'Success', int $code = 200): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'errors' => new \stdClass(),
            'meta' => [
                'timestamp' => now()->toIso8601String()
            ]
        ], $code);
    }

    /**
     * Standard error JSON response wrapper.
     */
    public static function error(string $message = 'Error occurred', mixed $errors = [], int $code = 400): JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'data' => new \stdClass(),
            'errors' => $errors ?: new \stdClass(),
            'meta' => [
                'timestamp' => now()->toIso8601String()
            ]
        ], $code);
    }

    /**
     * Standard paginated JSON response wrapper.
     */
    public static function paginated(mixed $resource, string $message = 'Data retrieved successfully'): JsonResponse
    {
        $paginated = $resource->resource->toArray(request());
        
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $resource,
            'errors' => new \stdClass(),
            'meta' => [
                'pagination' => [
                    'current_page' => $resource->currentPage() ?? null,
                    'last_page' => $resource->lastPage() ?? null,
                    'per_page' => $resource->perPage() ?? null,
                    'total' => $resource->total() ?? null,
                    'has_more' => $resource->hasMorePages() ?? null,
                    'cursor' => method_exists($resource, 'cursor') ? $resource->cursor()?->encode() : null
                ],
                'timestamp' => now()->toIso8601String()
            ]
        ], 200);
    }
}

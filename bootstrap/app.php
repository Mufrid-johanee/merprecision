<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
        apiPrefix: 'api',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'role' => \App\Http\Middleware\RoleMiddleware::class,
        ]);
        // Firebase auth uses Bearer tokens (see src/lib/api.ts), not Sanctum cookie sessions.
        // Do not apply EnsureFrontendRequestsAreStateful here — it requires CSRF cookies and
        // causes "CSRF token mismatch" for POST /api/v1/auth/firebase from localhost:3000.
        $middleware->api(prepend: [
            \App\Http\Middleware\SecurityHeadersMiddleware::class,
        ]);
        $middleware->validateCsrfTokens(except: [
            'api/*',
            'sanctum/csrf-cookie',
        ]);
        $middleware->trustProxies(at: '*');
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e, \Illuminate\Http\Request $request) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized',
                    'data' => new \stdClass(),
                    'errors' => new \stdClass(),
                ], 401);
            }
        });
    })->create();

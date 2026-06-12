# Phase 2 — System Architecture

**Stack:** Laravel 11 REST API + React SPA + MySQL (XAMPP local dev).

## High-level diagram

```
[React SPA :3000]
       | HTTPS JSON + Bearer token
       v
[Laravel API :8000] -----> [MySQL 8]
       |
       +----> [File cache / sync queue]  (local)
       |
       +----> [DomPDF] prescription PDF
       |
       +----> [Firebase Identity Toolkit] Google token verify
       |
       +----> [SSLCommerz] appointment + order payments (sandbox/live)
       |
       +----> [Daily.co API] video room + meeting tokens
```

## Frontend architecture

```
BrowserRouter
  └── LanguageProvider (i18n)
        └── AppProvider (auth, cart, profile gate)
              └── Routes
                    ├── Public: /, /login, /payment/*
                    ├── AuthGuard: /role-selection
                    └── RoleGuard: /patient/*, /doctor/*, /admin/*
```

- **Auth:** Firebase Google popup → Sanctum token in `sessionStorage`
- **Routing:** React Router 7 path-based URLs (no hash)
- **Code splitting:** `React.lazy()` for dashboards and heavy pages

## API design

- **Prefix:** `/api/v1`
- **Auth:** Laravel Sanctum personal access tokens (`Authorization: Bearer`)
- **CSRF:** Disabled for API Bearer flow (`api/*` excluded in `bootstrap/app.php`)
- **Unauthenticated API:** Returns **401** (not redirect)
- **Response envelope:**

```json
{
  "success": true,
  "message": "...",
  "data": {},
  "errors": {},
  "meta": { "timestamp": "..." }
}
```

## Layering (backend)

| Layer | Location | Rule |
|-------|----------|------|
| Routes | `routes/api.php` | Middleware, versioning |
| Controllers | `app/Http/Controllers/API/V1/` | Validate + delegate |
| Services | `app/Services/` | Business logic |
| Models | `app/Models/` | Eloquent relations |
| Resources | `app/Http/Resources/` | API JSON shaping |

## Auth architecture (current)

| Step | Component |
|------|-----------|
| 1 | User clicks Google Sign-In on `LoginPage` |
| 2 | Firebase returns ID token |
| 3 | `POST /auth/firebase` → `FirebaseAuthService` verifies token |
| 4 | New user → `needs_role_selection: true` |
| 5 | `POST /auth/set-role` assigns patient/doctor/admin |
| 6 | Admin role requires `ADMIN_SECRET_CODE` match |
| 7 | Sanctum token issued; frontend stores in sessionStorage |

**Removed:** `EmailPasswordAuthService` routes (`/auth/patient/*`, `/auth/doctor/*`, `/auth/admin/login`).

## External integrations

| Service | Purpose | Env vars |
|---------|---------|----------|
| Firebase | Google Sign-In | `FIREBASE_*`, `VITE_FIREBASE_*` |
| SSLCommerz | Payments | `SSLC_*` |
| Daily.co | Video rooms | `DAILY_API_KEY`, `VITE_DAILY_DOMAIN` |

## Deployment topology (production target)

```
[Nginx] → static React build + reverse proxy /api → [PHP-FPM Laravel]
                              → [MySQL]
                              → [Redis queue] (optional)
```

See [10_SCALABILITY_AND_PRODUCTION.md](./10_SCALABILITY_AND_PRODUCTION.md).

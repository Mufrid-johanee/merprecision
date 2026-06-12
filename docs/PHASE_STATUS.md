# Phase status tracker

Last updated: June 2026

| Phase | Title | Status | Notes |
|-------|-------|--------|-------|
| 1 | System design | ✅ | Google-only auth, route guards |
| 2 | System architecture | ✅ | Laravel 11, Sanctum, Firebase, React Router |
| 3 | Project structure | ✅ | Monorepo: `src/` + `app/` |
| 4 | Frontend structure | ✅ | LoginPage, guards, i18n, lazy routes |
| 5 | Backend modules | ✅ | Single Firebase auth endpoint |
| 6 | MVP functionality | ✅ | Core P1 complete |
| 7 | Interconnectivity | ✅ | Documented flows |
| 8 | Database | ✅ | TestDataSeeder + medicine bulk seed |
| 9 | Security | 🟡 | Route guards + 401; production hardening open |
| 10 | Scalability | 🟡 | Deploy scripts; XAMPP dev primary |

**Legend:** ✅ Complete · 🟡 Partial · ❌ Not started / Removed

## Feature checklist

| Feature | Frontend | Backend | Verified |
|---------|----------|---------|----------|
| Google Sign-In only | LoginPage | POST `/auth/firebase` | ✅ |
| Role selection (new users) | RoleSelectionPage | POST `/auth/set-role` | ✅ |
| Route guards | AuthGuard, RoleGuard | Sanctum + role middleware | ✅ |
| Sign out | Header | POST `/auth/logout` | ✅ |
| i18n EN/বাংলা | LanguageContext, Header | — | 🟡 Partial |
| Patient profile wizard | PatientProfileWizard | `/patients/profile` | ✅ |
| Doctor profile + approval | DoctorProfileWizard | `/doctors/profile`, admin | ✅ |
| Browse / book doctors | FindDoctors, BookAppointment | GET/POST `/appointments` | ✅ |
| Patient dashboard | PatientDashboard | `/patient/dashboard` | ✅ |
| Medicine catalog | MedicineDatabaseApp | `/medicines/*` | ✅ |
| Cart + orders | CartSidebar | `/cart/*`, `/orders/*` | ✅ |
| Admin panel + reports | AdminPanel | `/admin/*` | ✅ |
| SSLCommerz payment | paymentService | `/payment/*` | 🟡 Sandbox |
| Daily.co video | LiveCallModal | `/calls/*` | 🟡 Needs API key |
| Smoke tests | `npm run test` | `composer test` | ✅ |
| Email/password auth | — | — | ❌ Removed |
| AuthModal / OTP | — | — | ❌ Removed |
| SymptomChecker widget | — | — | ❌ Removed |

## How to run

1. XAMPP MySQL running
2. `.\start.ps1` or manual serve + `npm run dev`
3. Configure `.env` + `.env.local` (Firebase, admin secret)
4. Seed test data: `php artisan db:seed --class=TestDataSeeder`
5. Open http://localhost:3000

See [SETUP.md](./SETUP.md).

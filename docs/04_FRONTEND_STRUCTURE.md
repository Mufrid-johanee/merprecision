# Phase 4 — Frontend Structure

**Stack:** React 19, Vite 6, Tailwind CSS 4, TypeScript, React Router 7.

## Entry

```
main.tsx → BrowserRouter → App → LanguageProvider → AppProvider → Routes
```

## Routing (`App.tsx`)

| Path | Guard | Component |
|------|-------|-----------|
| `/` | Public | LandingPage (redirect if logged in) |
| `/login` | Public | LoginPage — Google only |
| `/role-selection` | Authenticated | RoleSelectionPage (new users) |
| `/unauthorized` | Public | UnauthorizedPage |
| `/patient/*` | Auth + role:patient | Dashboard, search, booking, medicines, orders |
| `/doctor/*` | Auth + role:doctor | PhysicianDashboard |
| `/admin/*` | Auth + role:admin | AdminPanel |
| `/payment/success` | Public | PaymentSuccessPage |
| `/payment/fail` | Public | PaymentFailPage |

Guards: `src/components/guards/AuthGuard.tsx`, `RoleGuard.tsx`

## Key components

| Component | Purpose |
|-----------|---------|
| `LoginPage` | Single "Sign in with Google" button |
| `RoleSelectionPage` | Patient / Doctor / Admin cards; admin secret code |
| `LandingPage` | Marketing, testimonials, how it works |
| `FindDoctors` | Search, filter, book CTA |
| `BookAppointment` | Slot picker + SSLCommerz payment |
| `PatientDashboard` | Appointments, vitals, Rx, health records |
| `PhysicianDashboard` | Queue, online toggle, earnings |
| `LiveCallModal` | Daily.co embed + PrescriptionPad |
| `MedicineDatabaseApp` | API catalog, debounced search, cart |
| `CartSidebar` / `FloatingCartButton` | Cart UI |
| `AdminPanel` | Dashboard, doctors, medicines, orders, reports |
| `Header` / `Footer` | Nav, Sign In, language toggle, Sign Out |

**Removed:** `AuthModal.tsx`, `SymptomChecker.tsx`, hash routing (`#/patient`).

## State (`AppContext.tsx`)

| State | Purpose |
|-------|---------|
| `userRole` | `patient` \| `doctor` \| `admin` |
| `profileGate` | Profile wizards / doctor pending |
| `needsRoleSelection` | New user → `/role-selection` |
| `isAuthenticated` | Sanctum token present |
| `completeAuthFlow()` | Post-login routing + profile gate |
| `signOut()` | Logout → `/login` |

Token: `sessionStorage` key `medprecision_token`.

## i18n (`src/i18n/`)

- `en.ts` / `bn.ts` — shared keys
- `LanguageContext` — `useLanguage().t('key')`, toggle in Header
- 🟡 Not all components migrated yet

## Service layer

| File | Endpoints |
|------|-----------|
| `authService.ts` | `/auth/firebase`, `/auth/set-role`, `/auth/logout` |
| `cartService.ts` | `/cart/*` |
| `orderService.ts` | `/orders`, `/admin/orders` |
| `doctorService.ts` | `/doctors`, slots |
| `appointmentService.ts` | `/appointments` |
| `medicineService.ts` | `/medicines/*` |
| `paymentService.ts` | `/payment/initiate-appointment` |
| `callService.ts` | `/calls/create-room`, `join-room`, `end-room` |
| `adminService.ts` | `/admin/dashboard/stats`, reports, doctors |
| `healthRecordService.ts` | `/patient/health-records`, vitals |
| `drugInteractionService.ts` | `/drug-interactions/check` |

All API calls log via `[API]` in `lib/api.ts`.

## Auth flow

1. User → `/login` → **Sign in with Google**
2. Firebase popup → ID token → `POST /auth/firebase`
3. If `is_new_user` or `needs_role_selection` → `/role-selection`
4. `POST /auth/set-role` (admin: secret code)
5. Profile wizard if incomplete → else role dashboard

## Scripts

```bash
npm run dev       # http://localhost:3000
npm run build     # production bundle
npm run lint      # tsc --noEmit
npm run test      # Vitest smoke tests
npm run start     # start.ps1
```

## Environment

```env
VITE_API_URL=http://127.0.0.1:8000/api/v1
VITE_FIREBASE_*=...
VITE_ADMIN_SECRET_CODE=MED@Admin2024
```

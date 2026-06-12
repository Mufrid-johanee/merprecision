# Phase 6 — Functionality & MVP Scope

## MVP definition (current)

**Done when:** A patient can sign in with Google, find doctors, book appointments, browse medicines, add to cart, place orders, and view order history. A doctor can register via Google, get approved, consult (video when configured), prescribe with interaction checks, and place orders for patients. Admin can approve doctors, manage medicines, and approve/reject pharmacy orders.

## Feature checklist

### Authentication

| Feature | Frontend | Backend | Status |
|---------|----------|---------|--------|
| Google Sign-In (Firebase) | LoginPage | POST `/auth/firebase` | ✅ |
| Role selection (new users) | RoleSelectionPage | POST `/auth/set-role` | ✅ |
| Admin secret code | RoleSelectionPage | `ADMIN_SECRET_CODE` | ✅ |
| Doctor register (BMDC) | DoctorProfileWizard | POST `/auth/register-doctor` | ✅ |
| Sign out | Header | POST `/auth/logout` | ✅ |
| Route guards | AuthGuard, RoleGuard | Sanctum + role middleware | ✅ |
| Patient email/password | — | — | ❌ Removed |
| Doctor email/password | — | — | ❌ Removed |
| Admin email/password | — | — | ❌ Removed |
| Phone / OTP auth | — | — | ❌ Removed |

### Profiles

| Feature | Status |
|---------|--------|
| Patient profile wizard (Firebase users) | ✅ |
| Doctor profile wizard + pending screen | ✅ |
| i18n on login / role selection / header | ✅ |
| Full i18n on all screens | 🟡 Partial |

### Consultation & prescriptions

| Feature | Status |
|---------|--------|
| Book / cancel appointments | ✅ API + UI |
| SSLCommerz appointment payment | 🟡 Sandbox |
| Live call (Daily.co) | 🟡 Needs API key |
| End call (`/calls/end-room`) | ✅ |
| Prescription pad + drug interactions | ✅ |
| Prescription vault | ✅ |
| POST `/prescriptions` + PDF download | ✅ API |

### Medicine & pharmacy

| Feature | Status |
|---------|--------|
| Medicine catalog from MySQL | ✅ |
| Cart (add/update/remove) | ✅ |
| Place order | ✅ |
| Apply prescription discount | ✅ |
| Patient order history | ✅ |
| Doctor order for patient | ✅ (requires Patient ID) |
| Admin order approval | ✅ |

### Admin

| Feature | Status |
|---------|--------|
| Approve/reject doctors | ✅ |
| Medicine CRUD | ✅ |
| Order approve/reject | ✅ |
| Dashboard stats + reports | ✅ |
| Patient health records + vitals | ✅ |
| Doctor reviews + platform feedback | ✅ |

### Testing & dev tooling

| Feature | Status |
|---------|--------|
| TestDataSeeder (3 doctors, 3 patients, 1 admin) | ✅ |
| PHPUnit smoke tests (`composer test`) | ✅ |
| Vitest smoke tests (`npm run test`) | ✅ |
| Console logging (`[API]`, `[AUTH]`, etc.) | ✅ |

## Acceptance criteria (key flows)

### Google sign-in (new patient)
1. `/login` → Google popup
2. `POST /auth/firebase` → `needs_role_selection: true`
3. `/role-selection` → Patient → `POST /auth/set-role`
4. Profile wizard if incomplete → `/patient/dashboard`

### Google sign-in (returning user)
1. `POST /auth/firebase` → token + role
2. Redirect to role dashboard (no role selection)

### Patient order flow
1. Browse `/medicines/catalog`
2. Add items to cart via POST `/cart/items`
3. POST `/orders` → status `pending`
4. Admin approves → status `approved`

### Doctor registration
- Google sign-in → Doctor role → profile wizard
- BMDC format `A-XXXXX`, cert PDF/image max 5MB
- Status `pending` until admin approves

### Admin access
- Google sign-in → Admin role + correct `ADMIN_SECRET_CODE`
- Or seeded admin email auto-assigned on firebase login

## Out of scope / removed

- AuthModal multi-tab login
- SymptomChecker widget
- Hash routing (`#/patient`)
- Workspace role toggle in header
- Email/password registration forms

## Future enhancements

- Full i18n on all components
- `react-window` virtualized medicine list
- E2E tests (Playwright) with real Google accounts
- Production SSLCommerz + Daily.co keys
- IPN webhook validation

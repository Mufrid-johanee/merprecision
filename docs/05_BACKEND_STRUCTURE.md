# Phase 5 — Backend Structure

**Stack:** Laravel 11, Sanctum, Spatie Permission.

All routes prefixed with `/api/v1`. Protected routes require `Authorization: Bearer {token}`.

---

## Auth (`AuthController`)

### Public

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/firebase` | POST | Google Sign-In via Firebase ID token |

### Protected

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/set-role` | POST | Any | Assign role (patient/doctor/admin); admin needs secret |
| `/auth/logout` | POST | Any | Revoke current token |
| `/auth/register-doctor` | POST | Patient | Doctor application with BMDC cert |

**Service:** `FirebaseAuthService` (Google token verification)

**Removed:** `/auth/patient/register`, `/auth/patient/login`, `/auth/doctor/register`, `/auth/doctor/login`, `/auth/admin/login`

---

## Cart (`CartController` + `CartService`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/cart` | GET | Get current user cart |
| `/cart/items` | POST | Add item `{ medicine_brand_id, quantity }` |
| `/cart/items/{id}` | PATCH | Update quantity |
| `/cart/items/{id}` | DELETE | Remove item |
| `/cart` | DELETE | Clear cart |

---

## Orders (`OrderController` + `OrderService`)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/orders` | GET | Any | List orders for current user |
| `/orders` | POST | Any | Place order from cart |
| `/orders/{id}` | GET | Any | Order detail |
| `/orders/{id}/apply-prescription` | POST | Any | Apply Rx discount if medicines match |
| `/orders/{id}/confirm` | POST | Doctor | Confirm doctor order → `pending` |

**Order statuses:** `pending`, `pending_doctor_approval`, `paid`, `approved`, `rejected`, `cancelled`, `emergency_pending`, `placed`, `fulfilled`

---

## Admin orders (`AdminOrderController`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/admin/orders` | GET | List orders (`?status=pending`) |
| `/admin/orders/{id}/approve` | PATCH | Approve order |
| `/admin/orders/{id}/reject` | PATCH | Reject with `{ reason }` |

---

## Patient (`PatientController` + `PatientProfileService`)

| Endpoint | Method | Auth |
|----------|--------|------|
| `/patients/profile` | GET/POST | Patient |
| `/patients/prescriptions` | GET | Patient |
| `/patient/dashboard` | GET | Patient |

---

## Patient health records (`HealthRecordController` + `HealthRecordService`)

| Endpoint | Method | Auth |
|----------|--------|------|
| `/patient/health-records` | GET/POST | Patient |
| `/patient/vitals` | GET/POST | Patient |

---

## Doctors (`DoctorController`)

| Endpoint | Method | Auth |
|----------|--------|------|
| `/doctors` | GET | Public |
| `/doctors/{id}` | GET | Public |
| `/doctors/profile` | GET/POST | Doctor |
| `/doctors/slots` | GET | Public |
| `/doctors/queue` | GET | Doctor |
| `/doctors/earnings` | GET | Doctor |

---

## Appointments

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/appointments` | GET | Any | List appointments |
| `/appointments` | POST | **Patient** | Book appointment |
| `/appointments/{id}` | GET | Any | Detail |
| `/appointments/{id}/cancel` | PATCH | Patient | Cancel |
| `/appointments/{id}/join` | GET | **Patient** | Daily.co join token |

---

## Medicines (`MedicineController`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/medicines/catalog` | GET | Paginated catalog |
| `/medicines/search` | GET | Search by name |
| `/medicines/{id}` | GET | Brand detail |
| `/drug-interactions/check` | GET | Interaction check |

---

## Payment (`PaymentController`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/payment/initiate-appointment` | POST | SSLCommerz session for appointment |
| `/payment/initiate-order` | POST | SSLCommerz for pharmacy order |
| `/payment/success` | POST/GET | Callback |
| `/payment/fail` | POST/GET | Callback |
| `/payment/cancel` | POST/GET | Callback |

Platform fee: 10% on appointments.

---

## Video calls (`DailyCallController`)

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/calls/create-room` | POST | Doctor | Create Daily room |
| `/calls/join-room` | POST | Patient/Doctor | Meeting token |
| `/calls/end-room` | POST | Doctor | End session |

---

## Admin

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/admin/dashboard/stats` | GET | KPIs |
| `/admin/doctors` | GET | Pending/approved doctors |
| `/admin/doctors/{id}/approve` | PATCH | Approve doctor |
| `/admin/doctors/{id}/reject` | PATCH | Reject |
| `/admin/medicines` | GET/POST/PATCH/DELETE | CRUD |
| `/admin/reports/*` | GET | Revenue, appointments, feedback |

---

## Middleware

| Middleware | Usage |
|------------|-------|
| `auth:sanctum` | All protected routes |
| `role:patient` | Patient-only endpoints |
| `role:doctor` | Doctor-only endpoints |
| `role:admin` | Admin-only endpoints |
| `throttle:auth` | Auth endpoints |

---

## Logging

Controllers log key events via `Log::info` / `Log::error` (auth, payment, calls).

---

## Testing

```powershell
composer test    # vendor/bin/phpunit — 9 smoke tests
```

Tests use MySQL database `medprecision` (see `phpunit.xml`).

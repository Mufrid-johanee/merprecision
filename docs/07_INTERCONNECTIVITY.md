# Phase 7 — Interconnectivity

How every part of the system communicates.

## Component map

```
[React :3000] --REST JSON + Bearer--> [Laravel :8000]
                                          |
                    +---------------------+---------------------+
                    |                     |                     |
                [MySQL]            [File cache]          [Firebase API]
                    |                                          |
              users, carts,                               Google token
              orders, medicines                             verification
```

## Flow 1: Google Sign-In (new user)

1. User opens `/login` → clicks **Sign in with Google**
2. Firebase popup → ID token
3. `POST /auth/firebase` with `{ id_token }`
4. `FirebaseAuthService` verifies via Google Identity Toolkit
5. If new user → `needs_role_selection: true`
6. Frontend navigates to `/role-selection`
7. User picks role → `POST /auth/set-role` (admin: secret code)
8. Sanctum token stored in `sessionStorage`
9. Profile wizard if needed → role dashboard

## Flow 2: Google Sign-In (returning user)

1. Firebase popup → ID token
2. `POST /auth/firebase`
3. Existing user with role → token issued immediately
4. `AppContext.completeAuthFlow()` → `/patient/dashboard`, `/doctor`, or `/admin`
5. If logged-in user hits `/` → auto-redirect to dashboard

## Flow 3: Route guard check

1. User navigates to `/patient/dashboard`
2. `AuthGuard` checks `isAuthenticated` → else redirect `/login`
3. `RoleGuard` checks `userRole === 'patient'` → else redirect `/unauthorized`
4. Component renders

## Flow 4: Medicine cart → order

1. `MedicineDatabaseApp` → `GET /medicines/catalog`
2. Add to cart → `POST /cart/items`
3. `CartSidebar` → `GET /cart` (via AppContext `refreshCart`)
4. Place order → `POST /orders`
5. `OrderService` creates `pharmacy_orders` + `pharmacy_order_items`, clears cart
6. Patient views → `GET /orders` in `OrderHistory`

## Flow 5: Admin approves order

1. Admin Panel → Orders tab → `GET /admin/orders?status=pending`
2. Approve → `PATCH /admin/orders/{id}/approve`
3. Order status → `approved`

## Flow 6: Doctor prescribes + adds to order

1. `LiveCallModal` → `PrescriptionPad`
2. Search medicines → `GET /medicines/search`
3. Check interactions → `GET /drug-interactions/check`
4. **Add to Order** → `POST /cart/items`
5. Cart sidebar → enter Patient ID → `POST /orders` → `pending_doctor_approval`
6. Doctor confirms → `POST /orders/{id}/confirm` → `pending`

## Flow 7: Book appointment + payment

1. `FindDoctors` → doctor detail → `BookAppointment`
2. Select slot → `POST /appointments` (patient role required)
3. `POST /payment/initiate-appointment` → SSLCommerz redirect
4. Success callback → `/payment/success` page
5. Appointment status updated server-side

## Flow 8: Video consultation

1. Doctor admits patient → `POST /calls/create-room`
2. Patient joins → `GET /appointments/{id}/join` or `POST /calls/join-room`
3. Daily.co iframe embeds in `LiveCallModal`
4. Doctor ends → `POST /calls/end-room`

## Flow 9: Language toggle

1. Header EN | বাংলা click
2. `LanguageContext.setLanguage('bn' | 'en')`
3. `t('key')` returns translated string on migrated components

## Data flow summary

| Frontend module | API prefix | Backend service |
|-----------------|------------|-----------------|
| authService | `/auth/*` | FirebaseAuthService |
| cartService | `/cart/*` | CartService |
| orderService | `/orders/*` | OrderService |
| appointmentService | `/appointments/*` | AppointmentService |
| paymentService | `/payment/*` | PaymentController |
| callService | `/calls/*` | DailyCallController |
| medicineService | `/medicines/*` | MedicineController |
| adminService | `/admin/*` | Admin controllers |

## Logging tags (frontend)

| Tag | Module |
|-----|--------|
| `[API]` | `lib/api.ts` — all HTTP |
| `[AUTH]` | authService, AppContext |
| `[GUARD]` | AuthGuard, RoleGuard |
| `[PAYMENT]` | paymentService |
| `[CALL]` | callService, LiveCallModal |
| `[LANG]` | LanguageContext |

## Error handling

- API 401 → clear token, redirect `/login`
- API 403 → redirect `/unauthorized`
- Network errors → user-facing toast / inline message
- Payment fail → `/payment/fail` with retry guidance

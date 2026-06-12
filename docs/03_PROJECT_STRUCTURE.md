# Phase 3 — Project Structure

## Directory tree

```
medprecision/
├── app/
│   ├── Http/Controllers/API/V1/
│   │   ├── Auth/AuthController.php
│   │   ├── Cart/CartController.php
│   │   ├── Order/OrderController.php
│   │   ├── Admin/AdminOrderController.php
│   │   ├── Admin/AdminMedicineController.php
│   │   ├── Admin/DoctorApprovalController.php
│   │   ├── Doctor/DoctorController.php
│   │   ├── Patient/PatientController.php
│   │   ├── Medicine/MedicineController.php
│   │   ├── Pharmacy/PharmacyOrderController.php
│   │   ├── Payment/PaymentController.php
│   │   ├── Call/DailyCallController.php
│   │   ├── Feedback/FeedbackController.php
│   │   ├── Patient/HealthRecordController.php
│   │   ├── Doctor/DoctorPatientController.php
│   │   └── ...
│   ├── Models/
│   │   ├── User, Patient, Doctor
│   │   ├── Cart, CartItem
│   │   ├── PharmacyOrder, PharmacyOrderItem
│   │   ├── Medicine, MedicineBrand
│   │   ├── PaymentTransaction, DoctorProfile
│   │   ├── PatientHealthRecord, doctor_reviews
│   │   └── ...
│   ├── Services/
│   │   ├── FirebaseAuthService.php
│   │   ├── CartService.php
│   │   ├── OrderService.php
│   │   └── ...
│   └── Helpers/ApiResponse.php
├── bootstrap/app.php
├── database/
│   ├── migrations/
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── AdminSeeder.php
│       └── TestDataSeeder.php
├── docs/
├── public/data/bd-geodata.json
├── routes/api.php
├── scripts/xampp-config.ps1
├── src/
│   ├── components/
│   │   ├── guards/AuthGuard.tsx, RoleGuard.tsx
│   │   ├── RoleSelectionPage.tsx
│   │   ├── CartSidebar.tsx
│   │   ├── admin/AdminPanel.tsx, AdminOrdersPanel.tsx
│   │   ├── patient/OrderHistory.tsx, PrescriptionVault.tsx, HealthRecords.tsx
│   │   ├── patient/BmiCalculator.tsx, PatientCallModal.tsx
│   │   ├── profile/PatientProfileWizard.tsx, DoctorProfileWizard.tsx
│   │   ├── PlatformFeedback.tsx, NotificationBell.tsx
│   │   └── dims/MedicineDatabaseApp.tsx, PrescriptionPad.tsx
│   ├── context/AppContext.tsx, LanguageContext.tsx
│   ├── i18n/en.ts, bn.ts
│   ├── pages/LoginPage.tsx, UnauthorizedPage.tsx, PaymentSuccessPage.tsx, PaymentFailPage.tsx
│   ├── lib/api.ts, firebase.ts, portalRoutes.ts
│   └── services/
│       ├── authService.ts
│       ├── cartService.ts
│       ├── orderService.ts
│       ├── medicineService.ts, paymentService.ts, callService.ts
│       ├── healthRecordService.ts, feedbackService.ts
│       └── ...
├── tests/Feature/SmokeTest.php, AdminAuthTest.php
├── src/tests/smoke.test.ts
├── start.ps1, start.bat, serve.bat, seed.bat, migrate.bat
├── composer.json
└── package.json
```

## Naming conventions

- API controllers: `{Module}Controller` under `API\V1\{Module}`
- Services: `{Module}Service`
- Frontend services: `{module}Service.ts`
- Route guards: `AuthGuard`, `RoleGuard`
- Pages: `{Name}Page.tsx`

## Environment files

| File | Purpose |
|------|---------|
| `.env` | Laravel (DB, Firebase, SSLCommerz, Daily, admin secret) |
| `.env.local` | Vite (API URL, Firebase client, `VITE_ADMIN_SECRET_CODE`) |
| `.env.example` | Template for both |

## Key scripts

| Script | Action |
|--------|--------|
| `start.ps1` / `start.bat` | MySQL check + migrate + serve + Vite |
| `composer test` | PHPUnit smoke tests |
| `npm run test` | Vitest smoke tests |
| `npm run dev` | Vite dev server (:3000) |

## Removed files (historical)

- `src/components/AuthModal.tsx`
- `src/components/patient/SymptomChecker.tsx`
- Email/password auth routes in `routes/api.php`

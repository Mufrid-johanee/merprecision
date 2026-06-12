# Phase 8 — Database Management

## Engine

MySQL 8.0, utf8mb4_unicode_ci, timezone Asia/Dhaka. Local dev via XAMPP.

Database name: **`medprecision`**

## Core tables

| Table | Purpose |
|-------|---------|
| `users` | email, password (nullable), firebase_uid, role, status |
| `patients` | profile, geodata, profile_completed |
| `doctors` | BMDC, fee, status, schedule, cert path |
| `doctor_specializations` | specialty per doctor |
| `doctor_availability` | weekly slots |
| `doctor_blocked_dates` | holidays |
| `appointments` | booking records + daily_room_url |
| `medicines` | generic + drug class + DIMS monograph fields |
| `medicine_brands` | Bangladesh brands with `price_bdt` |
| `drug_interactions` | drug_a, drug_b, severity, effect_description |
| `prescriptions` | Rx header |
| `prescription_medicines` | line items (medicine_brand_id) |
| `carts` | user_id, user_type (patient/doctor) |
| `cart_items` | cart_id, medicine_brand_id, quantity, price_at_addition |
| `pharmacy_orders` | order header: patient, doctor, prescription, totals, status |
| `pharmacy_order_items` | order line items |
| `personal_access_tokens` | Sanctum |
| `roles` / `permissions` | Spatie |
| `patient_health_records` | allergies, chronic conditions, surgeries, etc. |
| `patient_vitals_log` | heart rate, BP, glucose, weight, height |
| `doctor_profiles` | consultation_fee per doctor |
| `doctor_reviews` | post-appointment ratings |
| `platform_feedbacks` | public platform feedback |
| `payment_transactions` | SSLCommerz payment records |
| `otps` | Legacy (no active routes) |

## Key columns

### `users`
- `email` (unique), `password` (nullable for Firebase-only users)
- `firebase_uid`, `role` enum: patient | doctor | admin

### `pharmacy_orders`
- `patient_id`, `doctor_id`, `prescription_id`
- `subtotal_amount`, `discount_percent`, `discount_reason`, `total_amount`
- `status`: pending, pending_doctor_approval, paid, approved, rejected, cancelled, emergency_pending, placed, fulfilled
- `placed_by`: patient | doctor
- `rejection_reason`, `approved_at`

### `cart_items`
- FK `medicine_brand_id` → `medicine_brands.id`
- `price_at_addition` snapshot at add time

## Seeders

| Seeder | Data |
|--------|------|
| `RoleSeeder` | patient, doctor, admin roles |
| `AdminSeeder` | Admin user from `ADMIN_EMAIL` |
| `TestDataSeeder` | 3 doctors, 3 patients, 1 admin (Google test emails) |
| `MedicineSeeder` | Core generics + brands |
| `BulkMedicineSeeder` | ~44k brand variants |
| `DrugInteractionSeeder` | 22 interaction pairs |
| `DemoSeeder` | Sample doctors (optional) |

### TestDataSeeder accounts

| Role | Email |
|------|-------|
| Patient | rahim.uddin.test@gmail.com, korim.ali.test@gmail.com, fatema.begum.test@gmail.com |
| Doctor | sarah.ahmed.test@gmail.com, james.rahman.test@gmail.com, maria.hossain.test@gmail.com |
| Admin | medprecision.admin.test@gmail.com |

## Commands

```powershell
C:\xampp\php\php.exe artisan migrate --force
C:\xampp\php\php.exe artisan db:seed --force
C:\xampp\php\php.exe artisan db:seed --class=TestDataSeeder --force
C:\xampp\php\php.exe artisan db:seed --class=BulkMedicineSeeder --force
```

## Regenerate medicine bulk data

```powershell
npm run generate:medicines
php artisan db:seed --class=BulkMedicineSeeder --force
```

## PHPUnit

Tests use MySQL database `medprecision` (configured in `phpunit.xml`).

```powershell
composer test
```

## Backup (production)

- Daily mysqldump + retention 30 days
- Test restore monthly

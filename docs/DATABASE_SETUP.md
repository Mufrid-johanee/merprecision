# Database setup (phpMyAdmin / XAMPP)

## Database name

**MedPrecision** uses database name **`medprecision`** (not other project DBs like `axiome_db`).

## Step 1 — Create database

1. Open phpMyAdmin → **Databases**
2. Create: **`medprecision`**
3. Collation: `utf8mb4_unicode_ci`

## Step 2 — Configure `.env`

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=medprecision
DB_USERNAME=root
DB_PASSWORD=
```

## Step 3 — Run migrations + seed

```powershell
cd "E:\baadbaki\extra project\medprecision"
composer install
C:\xampp\php\php.exe artisan key:generate
C:\xampp\php\php.exe artisan migrate --force
C:\xampp\php\php.exe artisan db:seed --force
C:\xampp\php\php.exe artisan db:seed --class=TestDataSeeder --force
```

Optional — full medicine catalog:

```powershell
npm run generate:medicines
C:\xampp\php\php.exe artisan db:seed --class=BulkMedicineSeeder --force
```

## Tables created

After migrate you should see:

**Auth & users**
- `users`, `patients`, `doctors`
- `personal_access_tokens`, `roles`, `permissions`

**Clinical**
- `appointments`, `prescriptions`, `prescription_medicines`
- `patient_health_records`, `patient_vitals_log`
- `doctor_profiles`, `doctor_reviews`, `platform_feedbacks`

**Medicines**
- `medicines`, `medicine_brands`, `drug_interactions`

**Commerce**
- `carts`, `cart_items`
- `pharmacy_orders`, `pharmacy_order_items`
- `payment_transactions`

**Doctor scheduling**
- `doctor_specializations`, `doctor_availability`, `doctor_blocked_dates`

## Test data

After `TestDataSeeder`, sign in with Google using:

| Role | Email |
|------|-------|
| Patient | rahim.uddin.test@gmail.com |
| Doctor | sarah.ahmed.test@gmail.com |
| Admin | medprecision.admin.test@gmail.com |

Admin role selection requires `ADMIN_SECRET_CODE` (default: `MED@Admin2024`).

## Verify

```powershell
composer test
```

9 PHPUnit smoke tests should pass against the `medprecision` database.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Access denied for user | Check `DB_USERNAME` / `DB_PASSWORD` in `.env` |
| Unknown database | Create `medprecision` in phpMyAdmin |
| Migration failed | Check MySQL is running in XAMPP |
| Seed duplicate email | `migrate:fresh --seed` on dev only (destroys data) |

See [SETUP.md](./SETUP.md) for full environment setup.

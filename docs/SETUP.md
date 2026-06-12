# MedPrecision — Setup Guide (XAMPP / Windows)

## Prerequisites

- **Node.js 20+**
- **XAMPP** with PHP 8.2+ and MySQL 8
- **Firebase project** (required for Google Sign-In)
- **Composer** (via `composer.phar` in project or global)

## 1. Environment files

Copy `.env.example` → `.env` and create `.env.local` for Vite.

### Frontend (`.env.local`)

```env
VITE_API_URL=http://127.0.0.1:8000/api/v1

VITE_FIREBASE_API_KEY=your-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id

VITE_ADMIN_SECRET_CODE=MED@Admin2024
```

### Backend (`.env`)

```env
APP_URL=http://127.0.0.1:8000
DB_DATABASE=medprecision
DB_USERNAME=root
DB_PASSWORD=

FIREBASE_API_KEY=same-as-frontend
FIREBASE_PROJECT_ID=same-as-frontend

ADMIN_SECRET_CODE=MED@Admin2024

SSLC_STORE_ID=your-store-id
SSLC_STORE_PASSWORD=your-store-password
SSLC_SANDBOX=true

DAILY_API_KEY=your-daily-api-key
VITE_DAILY_DOMAIN=your-subdomain.daily.co
```

> Use `127.0.0.1` (not `localhost`) for API URL to avoid CSRF/session issues.
>
> **Project path:** edit `scripts\xampp-config.ps1` if your folder differs from `E:\baadbaki\extra project\medprecision`.

## 2. Start MySQL (XAMPP)

XAMPP Control Panel → Start **MySQL**. Create database `medprecision` (collation: `utf8mb4_unicode_ci`).

## 3. Install & migrate

```powershell
cd "E:\baadbaki\extra project\medprecision"
composer install
npm install
C:\xampp\php\php.exe artisan key:generate
C:\xampp\php\php.exe artisan migrate --force
C:\xampp\php\php.exe artisan db:seed --force
C:\xampp\php\php.exe artisan db:seed --class=TestDataSeeder --force
```

Or use **`start.bat`** / **`.\start.ps1`** for one-click start.

## 4. Run servers

```powershell
C:\xampp\php\php.exe artisan serve --host=127.0.0.1 --port=8000
npm run dev
```

## 5. URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Login | http://localhost:3000/login |
| API | http://127.0.0.1:8000/api/v1 |
| Health | http://127.0.0.1:8000/up |

## 6. Sign in

1. Open http://localhost:3000/login
2. Click **Sign in with Google**
3. **New user:** redirected to `/role-selection` → pick Patient | Doctor | Admin
4. **Admin:** enter secret code when selecting Admin role (`MED@Admin2024` by default)
5. **Returning user:** goes directly to role dashboard

### Test accounts (after TestDataSeeder)

| Role | Google email |
|------|--------------|
| Patient | rahim.uddin.test@gmail.com |
| Doctor | sarah.ahmed.test@gmail.com |
| Admin | medprecision.admin.test@gmail.com |

Each Gmail must be a real Google account matching the seeded email.

## 7. Verify features

| Test | Expected |
|------|----------|
| `/patient/dashboard` without login | Redirect to `/login` |
| Medicines (logged in) | Catalog loads from API |
| Add to cart | Cart badge updates |
| Book appointment | SSLCommerz sandbox (if configured) |
| Language toggle (Header) | EN ↔ বাংলা on core screens |
| Sign out | Clears token, returns to `/login` |

## 8. Tests

```powershell
composer test                    # PHPUnit (9 smoke tests)
npm run test                     # Vitest frontend smoke tests
npm run lint && npm run build
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| MySQL connection refused | Start MySQL in XAMPP |
| Firebase sign-in fails | All `VITE_FIREBASE_*` in `.env.local`; authorized domains in Firebase Console |
| Admin role rejected | Match `ADMIN_SECRET_CODE` in `.env` and `VITE_ADMIN_SECRET_CODE` in `.env.local` |
| 401 on protected API | Token in sessionStorage; re-login |
| Port 8000 blocked | `artisan serve --port=8080` and update `VITE_API_URL` |

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for phpMyAdmin steps.

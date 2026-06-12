# MedPrecision — Setup

Rural Telemedicine Platform for Bangladesh.

## Requirements

- PHP 8.2+
- Node.js 20+
- MySQL (XAMPP recommended)
- Composer
- Firebase project (Google Sign-In)
- SSLCommerz sandbox credentials (optional, for payments)
- Daily.co API key (optional, for video calls)

## Install

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
npm run dev
```

Frontend: http://localhost:3000  
API: http://127.0.0.1:8000

## Environment

Copy `.env.example` to `.env` and set:

| Key | Purpose |
|-----|---------|
| `FIREBASE_API_KEY` / `VITE_FIREBASE_*` | Google authentication |
| `ADMIN_SECRET_CODE` / `VITE_ADMIN_SECRET_CODE` | Admin role selection |
| `DAILY_API_KEY` | Video consultations |
| `SSLC_STORE_ID` / `SSLC_STORE_PASSWORD` | Payment gateway |

Default admin secret: `MED@Admin2024`

## Test Accounts

Sign in with **Google** using these Gmail addresses (seeded in database):

| Role | Email |
|------|-------|
| Patient | rahim.uddin.test@gmail.com |
| Doctor | sarah.ahmed.test@gmail.com |
| Admin | medprecision.admin.test@gmail.com |

Additional seeded doctors: james.rahman.test@gmail.com, maria.hossain.test@gmail.com  
Additional patients: korim.ali.test@gmail.com, fatema.begum.test@gmail.com

**Note:** Each test Gmail must exist in Firebase/Google and match the seeded email for login to link correctly.

Admin login requires `ADMIN_SECRET_CODE` from `.env` when selecting the Admin role on first sign-in.

## Routes

| Path | Access |
|------|--------|
| `/login` | Google sign-in |
| `/role-selection` | New users only |
| `/patient/*` | Patient role |
| `/doctor` | Doctor role |
| `/admin` | Admin role |
| `/unauthorized` | Wrong role |

## Commands

```bash
npm run lint          # TypeScript check
npm run build         # Production build
composer test         # PHPUnit (9 smoke tests)
npm run test          # Vitest frontend smoke tests
php artisan db:seed --class=TestDataSeeder
php artisan medicines:import   # Import medicine CSV
```

## Stack

- React 19 + Vite + Tailwind
- Laravel 11 + Sanctum
- MySQL
- Firebase Auth (Google only)
- Daily.co WebRTC
- SSLCommerz

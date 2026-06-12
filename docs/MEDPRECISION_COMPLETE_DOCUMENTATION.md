# MedPrecision — সম্পূর্ণ প্রজেক্ট ডকুমেন্টেশন
# Complete Project Documentation (Bangla + English)

> **Last updated:** June 2026  
> এই ফাইলটি `docs/` ফোল্ডারের সব ডকুমেন্ট একত্রিত করে। Individual files আলাদাভাবেও আপডেট রাখা হয়েছে।

---

## Table of Contents / সূচিপত্র

1. [Project Overview](#1-project-overview)
2. [System Design](#2-system-design)
3. [System Architecture](#3-system-architecture)
4. [Project Structure](#4-project-structure)
5. [Frontend Structure](#5-frontend-structure)
6. [Backend API Reference](#6-backend-api-reference)
7. [Functionality & MVP Scope](#7-functionality--mvp-scope)
8. [Interconnectivity](#8-interconnectivity)
9. [Database Management](#9-database-management)
10. [DIMS — Medicine Database](#10-dims--medicine-database)
11. [Security](#11-security)
12. [Scalability & Production](#12-scalability--production)
13. [Setup Guide (Windows + XAMPP)](#13-setup-guide)
14. [Database Setup](#14-database-setup)
15. [Phase Status Tracker](#15-phase-status-tracker)
16. [Production Roadmap](#16-production-roadmap)

---

## 1. Project Overview

### নাম / Name

**MedPrecision** — Rural Telemedicine Ecosystem (Bangladesh)

### Vision / লক্ষ্য

গ্রামীণ বাংলাদেশের মানুষ যেন **কম ব্যান্ডউইথ** এবং **সস্তা অ্যান্ড্রয়েড ফোন** দিয়েও ডাক্তার দেখাতে, ওষুধের তথ্য পেতে, ডিজিটাল প্রেসক্রিপশন রাখতে এবং ফার্মেসি অর্ডার করতে পারে — এই প্ল্যাটফর্ম সেই লক্ষ্যে তৈরি।

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite 6, Tailwind CSS 4, TypeScript, React Router 7 |
| Backend | Laravel 11 API, Sanctum, Spatie Permission |
| Auth | **Google-only** via Firebase |
| Database | MySQL 8 (XAMPP local dev) |
| Cache / Queue | File/sync (local); Redis optional for production |
| Payment | SSLCommerz (sandbox/live) |
| Video | Daily.co (`@daily-co/daily-js`) |
| i18n | EN / বাংলা toggle (partial rollout) |

### URLs (Local)

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Login | http://localhost:3000/login |
| API | http://127.0.0.1:8000/api/v1 |
| Health | http://127.0.0.1:8000/up |

### Feature Status Summary

| Area | Status |
|------|--------|
| Google-only auth + role selection | ✅ |
| React Router + AuthGuard + RoleGuard | ✅ |
| Patient & doctor profile wizards | ✅ |
| Find doctors, book appointments | ✅ |
| DIMS medicine catalog (~44k brands) | ✅ |
| Shopping cart + pharmacy orders | ✅ |
| Admin approval (doctors, medicines, orders) | ✅ |
| Prescription vault + PDF + Rx discount | ✅ |
| Drug interaction alerts | ✅ |
| Patient health records + vitals | ✅ |
| Doctor reviews + platform feedback | ✅ |
| SSLCommerz payment (appointment + order) | 🟡 Sandbox |
| Daily.co video calls | 🟡 Needs `DAILY_API_KEY` |
| i18n EN/বাংলা | 🟡 Core UI only |
| TestDataSeeder + smoke tests | ✅ |
| Email/password auth | ❌ Removed |
| AuthModal / hash routing | ❌ Removed |
| SymptomChecker widget | ❌ Removed |

### Demo / Test Credentials

Sign in with **Google** using seeded Gmail addresses (run `TestDataSeeder` first):

| Role | Email |
|------|-------|
| **Patient** | rahim.uddin.test@gmail.com |
| **Doctor** | sarah.ahmed.test@gmail.com |
| **Admin** | medprecision.admin.test@gmail.com |

Admin role selection requires secret code: `MED@Admin2024` (env: `ADMIN_SECRET_CODE` / `VITE_ADMIN_SECRET_CODE`).

### One-Click Start (Windows)

```powershell
cd "E:\baadbaki\extra project\medprecision"
.\start.ps1
```

| Script | Purpose |
|--------|---------|
| `start.bat` / `start.ps1` | Migrate + seed + API + frontend |
| `composer test` | PHPUnit smoke tests (9 tests) |
| `npm run test` | Vitest smoke tests |
| `npm run dev` | Vite dev server (:3000) |

---

## 2. System Design

### Mission

Connect rural Bangladeshi patients to licensed doctors via telemedicine: appointments, consultations, digital prescriptions, medicine lookup (DIMS), and pharmacy ordering.

### User Personas

| Persona | Primary need |
|---------|--------------|
| Rural patient | Talk to doctor, get Rx, order medicines |
| BMDC doctor | Consultations, prescribe, order for patients |
| Platform admin | Approve doctors & pharmacy orders |

### Patient Flow (implemented)

1. `/login` → Sign in with Google
2. New user → `/role-selection` → Patient
3. Find doctors → Book appointment (SSLCommerz)
4. Dashboard: vitals, Rx vault, order history
5. Medicines → catalog → cart → place order
6. Live consultation via Daily.co (when configured)

### Doctor Flow (implemented)

1. Google sign-in → Doctor role → profile wizard
2. Admin approval (`pending` → `approved`)
3. Dashboard → queue → admit → live call
4. Prescription pad + drug interactions + Add to Order
5. Place order for patient (requires Patient ID)

### Admin Flow (implemented)

1. Google sign-in → Admin role + secret code
2. Approve/reject doctors
3. Medicine CRUD
4. Order approve/reject
5. Reports (revenue, appointments, feedback)

### Removed Features

- Email/password registration
- Phone OTP auth
- AuthModal multi-tab sign-in
- Symptom checker widget
- Hash routing (`#/patient`)
- Workspace role toggle in header

---

## 3. System Architecture

### High-Level Diagram

```
[React SPA :3000]
       | HTTPS JSON + Bearer token
       v
[Laravel API :8000] -----> [MySQL 8]
       |
       +----> [Firebase] Google token verify
       +----> [SSLCommerz] payments
       +----> [Daily.co] video rooms
       +----> [DomPDF] prescription PDF
```

### Frontend Architecture

```
BrowserRouter
  └── LanguageProvider (i18n)
        └── AppProvider (auth, cart, profile gate)
              └── Routes
                    ├── Public: /, /login, /payment/*
                    ├── AuthGuard: /role-selection
                    └── RoleGuard: /patient/*, /doctor/*, /admin/*
```

### API Design

- Prefix: `/api/v1`
- Auth: Sanctum Bearer token
- Unauthenticated API → **401**
- Response envelope: `{ success, message, data, errors, meta }`

### Auth Flow

1. Firebase Google popup → ID token
2. `POST /auth/firebase`
3. New user → `/role-selection` → `POST /auth/set-role`
4. Admin requires `ADMIN_SECRET_CODE`
5. Token in `sessionStorage` → role dashboard

---

## 4. Project Structure

```
medprecision/
├── src/
│   ├── components/guards/     AuthGuard, RoleGuard
│   ├── components/            dashboards, dims, admin, patient
│   ├── context/               AppContext, LanguageContext
│   ├── i18n/                  en.ts, bn.ts
│   ├── pages/                 LoginPage, Payment*, Unauthorized
│   ├── services/              authService, cartService, ...
│   └── lib/                   api.ts, firebase.ts, portalRoutes.ts
├── app/Http/Controllers/API/V1/
├── database/seeders/          TestDataSeeder, BulkMedicineSeeder, ...
├── tests/Feature/             SmokeTest, AdminAuthTest
├── src/tests/smoke.test.ts
├── routes/api.php
└── docs/
```

**Removed:** `AuthModal.tsx`, `SymptomChecker.tsx`, email/password auth routes.

---

## 5. Frontend Structure

### Routes

| Path | Guard | Component |
|------|-------|-----------|
| `/` | Public | LandingPage |
| `/login` | Public | LoginPage — Google only |
| `/role-selection` | Auth | RoleSelectionPage |
| `/patient/*` | patient | PatientDashboard, medicines, orders |
| `/doctor/*` | doctor | PhysicianDashboard |
| `/admin/*` | admin | AdminPanel |
| `/payment/success\|fail` | Public | Payment result pages |
| `/unauthorized` | Public | UnauthorizedPage |

### Key Components

| Component | Purpose |
|-----------|---------|
| `LoginPage` | Single Google Sign-In button |
| `RoleSelectionPage` | Patient / Doctor / Admin + admin secret |
| `MedicineDatabaseApp` | API catalog, search, cart |
| `LiveCallModal` | Daily.co + PrescriptionPad |
| `AdminPanel` | Doctors, medicines, orders, reports |
| `Header` | Nav, language toggle EN/বাংলা, sign out |

### State (AppContext)

- `userRole`, `isAuthenticated`, `needsRoleSelection`, `profileGate`
- Token: `sessionStorage` key `medprecision_token`

### Scripts

```bash
npm run dev       # :3000
npm run build
npm run lint
npm run test      # Vitest
```

---

## 6. Backend API Reference

### Auth (public)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/firebase` | POST | Google Sign-In via Firebase ID token |

### Auth (protected)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/set-role` | POST | Assign role; admin needs secret |
| `/auth/logout` | POST | Revoke token |
| `/auth/register-doctor` | POST | Doctor application (BMDC cert) |

### Cart

| Endpoint | Method |
|----------|--------|
| `/cart` | GET |
| `/cart/items` | POST |
| `/cart/items/{id}` | PATCH, DELETE |
| `/cart` | DELETE |

### Orders

| Endpoint | Method | Auth |
|----------|--------|------|
| `/orders` | GET, POST | Any |
| `/orders/{id}` | GET | Any |
| `/orders/{id}/confirm` | POST | Doctor |

### Appointments

| Endpoint | Method | Auth |
|----------|--------|------|
| `/appointments` | GET | Any |
| `/appointments` | POST | **Patient** |
| `/appointments/{id}/join` | GET | **Patient** |

### Medicines

| Endpoint | Method |
|----------|--------|
| `/medicines/catalog` | GET |
| `/medicines/search` | GET |
| `/drug-interactions/check` | GET |

### Payment

| Endpoint | Method |
|----------|--------|
| `/payment/initiate-appointment` | POST |
| `/payment/initiate-order` | POST |
| `/payment/success`, `/fail`, `/cancel` | GET/POST |

### Video (Daily.co)

| Endpoint | Method | Auth |
|----------|--------|------|
| `/calls/create-room` | POST | Doctor |
| `/calls/join-room` | POST | Patient/Doctor |
| `/calls/end-room` | POST | Doctor |

### Admin

| Endpoint | Method |
|----------|--------|
| `/admin/dashboard/stats` | GET |
| `/admin/doctors/{id}/approve` | PATCH |
| `/admin/medicines` | CRUD |
| `/admin/orders` | GET, approve, reject |

---

## 7. Functionality & MVP Scope

### Authentication Checklist

| Feature | Status |
|---------|--------|
| Google Sign-In | ✅ |
| Role selection | ✅ |
| Route guards | ✅ |
| Email/password | ❌ Removed |
| OTP | ❌ Removed |

### Core Features

| Feature | Status |
|---------|--------|
| Book/cancel appointments | ✅ |
| Medicine catalog + cart + orders | ✅ |
| Admin doctor/medicine/order approval | ✅ |
| Prescription pad + interactions | ✅ |
| SSLCommerz payment | 🟡 Sandbox |
| Daily.co video | 🟡 Needs API key |
| Smoke tests | ✅ |

---

## 8. Interconnectivity

### Flow: Google Sign-In (new user)

1. `/login` → Google popup
2. `POST /auth/firebase` → `needs_role_selection: true`
3. `/role-selection` → `POST /auth/set-role`
4. Profile wizard if needed → dashboard

### Flow: Cart → Order

1. `GET /medicines/catalog`
2. `POST /cart/items`
3. `POST /orders` → status `pending`
4. Admin `PATCH /admin/orders/{id}/approve`

### Flow: Video Call

1. Doctor `POST /calls/create-room`
2. Patient `GET /appointments/{id}/join`
3. Daily.co embed in `LiveCallModal`
4. Doctor `POST /calls/end-room`

### Logging Tags

| Tag | Module |
|-----|--------|
| `[API]` | All HTTP requests |
| `[AUTH]` | Login, logout, role |
| `[GUARD]` | Route guards |
| `[PAYMENT]` | SSLCommerz |
| `[CALL]` | Daily.co |

---

## 9. Database Management

### Engine

MySQL 8, database name **`medprecision`**, utf8mb4_unicode_ci.

### Core Tables

`users`, `patients`, `doctors`, `appointments`, `medicines`, `medicine_brands`, `drug_interactions`, `carts`, `cart_items`, `pharmacy_orders`, `pharmacy_order_items`, `prescriptions`, `payment_transactions`, `patient_health_records`, `patient_vitals_log`

### Seeders

| Seeder | Purpose |
|--------|---------|
| `TestDataSeeder` | 3 doctors, 3 patients, 1 admin (Google emails) |
| `BulkMedicineSeeder` | ~44k brand variants |
| `DrugInteractionSeeder` | 22 interaction pairs |
| `AdminSeeder` | Admin from `ADMIN_EMAIL` |

### Commands

```powershell
php artisan migrate --force
php artisan db:seed --force
php artisan db:seed --class=TestDataSeeder --force
composer test
```

---

## 10. DIMS — Medicine Database

Integrated medicine database for Bangladesh.

| Feature | API | Frontend |
|---------|-----|----------|
| Catalog browse | `GET /medicines/catalog` | MedicineDatabaseApp |
| Search | `GET /medicines/search` | PrescriptionPad, DIMS |
| Interactions | `GET /drug-interactions/check` | PrescriptionPad |
| Add to cart | `POST /cart/items` | MedicineDatabaseApp |

Static JSON catalog (`public/data/medicines-catalog.json`) is **deprecated** — live data from MySQL.

---

## 11. Security

### Implemented

- Firebase Google token verification server-side
- Sanctum tokens in sessionStorage
- Role middleware + frontend guards
- Admin secret code for role selection
- Rate limiting on auth endpoints
- CORS whitelist via env

### Before Go-Live

1. `APP_DEBUG=false`
2. Rotate `ADMIN_SECRET_CODE`
3. HTTPS + firewall
4. Firebase production domains
5. `composer audit` + `npm audit`
6. Pentest before real patient data

---

## 12. Scalability & Production

### Local Dev

XAMPP + `.\start.ps1` → frontend :3000, API :8000

### Production VPS (0–5k users)

2 vCPU, 4 GB RAM, Nginx, PHP-FPM 8.2, MySQL 8, Redis

### Deploy Checklist

```bash
composer install --no-dev
php artisan migrate --force
npm ci && npm run build
composer test
```

Set `APP_DEBUG=false`, restrict CORS, SSL via Certbot.

---

## 13. Setup Guide

### Prerequisites

Node.js 20+, XAMPP (PHP 8.2+, MySQL 8), Firebase project, Composer

### Environment

**`.env.local` (Vite):**
```env
VITE_API_URL=http://127.0.0.1:8000/api/v1
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_ADMIN_SECRET_CODE=MED@Admin2024
```

**`.env` (Laravel):**
```env
DB_DATABASE=medprecision
FIREBASE_API_KEY=...
FIREBASE_PROJECT_ID=...
ADMIN_SECRET_CODE=MED@Admin2024
SSLC_STORE_ID=...
DAILY_API_KEY=...
```

### Install & Run

```powershell
composer install && npm install
php artisan key:generate
php artisan migrate --force
php artisan db:seed --class=TestDataSeeder --force
php artisan serve --host=127.0.0.1 --port=8000
npm run dev
```

### Verify

| Test | Expected |
|------|----------|
| `/patient/dashboard` without login | Redirect `/login` |
| Google sign-in | Token stored, dashboard loads |
| Language toggle | EN ↔ বাংলা |
| `composer test` | 9 tests pass |
| `npm run test` | Vitest pass |

---

## 14. Database Setup

1. phpMyAdmin → create database **`medprecision`**
2. Configure `.env` DB settings
3. `php artisan migrate --force`
4. `php artisan db:seed --class=TestDataSeeder --force`
5. Optional: `BulkMedicineSeeder` for full catalog

---

## 15. Phase Status Tracker

| Phase | Title | Status |
|-------|-------|--------|
| 1 | System design | ✅ |
| 2 | Architecture | ✅ |
| 3 | Project structure | ✅ |
| 4 | Frontend | ✅ |
| 5 | Backend | ✅ |
| 6 | MVP functionality | ✅ |
| 7 | Interconnectivity | ✅ |
| 8 | Database | ✅ |
| 9 | Security | 🟡 |
| 10 | Scalability | 🟡 |

---

## 16. Production Roadmap

### Completed

- Google-only auth, route guards, TestDataSeeder, smoke tests
- Full MVP: appointments, medicines, cart, orders, admin panel
- SSLCommerz + Daily.co integration (sandbox / needs keys)

### Remaining

- VPS deploy + SSL
- SSLCommerz live credentials + IPN validation
- Daily.co production API key
- Full i18n on all components
- E2E tests with real Google accounts
- Security pentest

### Launch Order

1. Staging deploy
2. Firebase production domain
3. Test all flows with Google auth
4. SSLCommerz live switch
5. Daily.co production
6. Load test + pentest
7. Go live

---

## Individual Doc Files

| File | Topic |
|------|-------|
| [00_PROJECT_OVERVIEW.md](./00_PROJECT_OVERVIEW.md) | Overview |
| [01_SYSTEM_DESIGN.md](./01_SYSTEM_DESIGN.md) | UX & flows |
| [02_SYSTEM_ARCHITECTURE.md](./02_SYSTEM_ARCHITECTURE.md) | Architecture |
| [03_PROJECT_STRUCTURE.md](./03_PROJECT_STRUCTURE.md) | File tree |
| [04_FRONTEND_STRUCTURE.md](./04_FRONTEND_STRUCTURE.md) | React routes & components |
| [05_BACKEND_STRUCTURE.md](./05_BACKEND_STRUCTURE.md) | API reference |
| [06_FUNCTIONALITY_SCOPE.md](./06_FUNCTIONALITY_SCOPE.md) | MVP checklist |
| [07_INTERCONNECTIVITY.md](./07_INTERCONNECTIVITY.md) | Data flows |
| [08_DATABASE_MANAGEMENT.md](./08_DATABASE_MANAGEMENT.md) | Schema & seeders |
| [09_SECURITY_CHECKLIST.md](./09_SECURITY_CHECKLIST.md) | Security |
| [10_SCALABILITY_AND_PRODUCTION.md](./10_SCALABILITY_AND_PRODUCTION.md) | Deploy |
| [SETUP.md](./SETUP.md) | Setup guide |
| [DATABASE_SETUP.md](./DATABASE_SETUP.md) | phpMyAdmin steps |
| [PHASE_STATUS.md](./PHASE_STATUS.md) | Status tracker |
| [DIMS.md](./DIMS.md) | Medicine database |
| [SECURITY_AUDIT.md](./SECURITY_AUDIT.md) | Audit matrix |
| [PRODUCTION_ROADMAP.md](./PRODUCTION_ROADMAP.md) | Launch plan |

---

*End of MedPrecision Complete Documentation — June 2026*

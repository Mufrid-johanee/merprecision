# 00 — Project Overview

## Name

**MedPrecision** — Rural Telemedicine Ecosystem (Bangladesh)

## Vision

Rural users in Bangladesh access doctor consultation, medicine information, digital prescriptions, pharmacy ordering, and healthcare services on low-bandwidth connections and low-end Android phones.

## Repository layout

```
medprecision/
├── src/                    # React 19 frontend (Vite, React Router)
│   ├── components/         # UI components + guards/
│   ├── context/            # AppContext, LanguageContext
│   ├── i18n/               # en.ts, bn.ts
│   ├── pages/              # LoginPage, Payment*, Unauthorized
│   └── services/           # API client modules
├── app/                    # Laravel 11 application code
├── routes/api.php          # REST API v1
├── database/               # Migrations + seeders (incl. TestDataSeeder)
├── docs/                   # Documentation (this folder)
├── tests/Feature/          # PHPUnit smoke tests
├── deploy/                 # Nginx, queue worker configs
├── scripts/                # XAMPP path config
├── start.ps1 / start.bat   # One-click local start
└── package.json
```

## Current implementation status (June 2026)

| Area | Status |
|------|--------|
| **Google-only auth** (Firebase) | ✅ |
| Login page + role selection (new users) | ✅ |
| React Router + AuthGuard + RoleGuard | ✅ |
| i18n (EN / বাংলা toggle) | 🟡 Core UI migrated; some components English-only |
| Patient UI (search, book, dashboard, medicines, orders) | ✅ |
| Doctor UI (dashboard, queue, live call, Rx pad) | ✅ |
| Admin panel (stats, doctors, medicines, orders, reports) | ✅ |
| Appointments + SSLCommerz payment (10% platform fee) | ✅ Sandbox |
| Daily.co video (audio-first, camera off default) | 🟡 Needs `DAILY_API_KEY` |
| Medicine catalog (~6k+ brands, API paginated) | ✅ |
| Cart + pharmacy orders + admin approval | ✅ |
| Drug interactions + prescription validation | ✅ |
| Test data seeder (3 doctors, 3 patients, 1 admin) | ✅ |
| Email/password / phone auth | ❌ Removed |
| AuthModal / hash routing (`#/patient`) | ❌ Removed |

## Demo / test credentials

Sign in with **Google** using seeded Gmail addresses (run `TestDataSeeder` first):

| Role | Email |
|------|-------|
| **Patient** | rahim.uddin.test@gmail.com |
| **Doctor** | sarah.ahmed.test@gmail.com |
| **Admin** | medprecision.admin.test@gmail.com |

Admin role selection requires `ADMIN_SECRET_CODE` / `VITE_ADMIN_SECRET_CODE` (default: `MED@Admin2024`).

Additional seeded users: james.rahman.test@gmail.com, maria.hossain.test@gmail.com (doctors); korim.ali.test@gmail.com, fatema.begum.test@gmail.com (patients).

## URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API | http://127.0.0.1:8000/api/v1 |
| Health | http://127.0.0.1:8000/up |

## Related documents

- [01_SYSTEM_DESIGN.md](./01_SYSTEM_DESIGN.md)
- [02_SYSTEM_ARCHITECTURE.md](./02_SYSTEM_ARCHITECTURE.md)
- [03_PROJECT_STRUCTURE.md](./03_PROJECT_STRUCTURE.md)
- [04_FRONTEND_STRUCTURE.md](./04_FRONTEND_STRUCTURE.md)
- [05_BACKEND_STRUCTURE.md](./05_BACKEND_STRUCTURE.md)
- [06_FUNCTIONALITY_SCOPE.md](./06_FUNCTIONALITY_SCOPE.md)
- [07_INTERCONNECTIVITY.md](./07_INTERCONNECTIVITY.md)
- [08_DATABASE_MANAGEMENT.md](./08_DATABASE_MANAGEMENT.md)
- [09_SECURITY_CHECKLIST.md](./09_SECURITY_CHECKLIST.md)
- [10_SCALABILITY_AND_PRODUCTION.md](./10_SCALABILITY_AND_PRODUCTION.md)
- [PHASE_STATUS.md](./PHASE_STATUS.md)
- [SETUP.md](./SETUP.md)
- [MEDPRECISION_COMPLETE_DOCUMENTATION.md](./MEDPRECISION_COMPLETE_DOCUMENTATION.md) — **combined master doc**

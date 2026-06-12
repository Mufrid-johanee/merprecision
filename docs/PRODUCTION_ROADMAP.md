# Production roadmap

## Completed (ready for staging)

- [x] Google-only auth (Firebase)
- [x] Login page + role selection for new users
- [x] React Router + AuthGuard + RoleGuard
- [x] Patient & doctor profiles with admin approval
- [x] Medicine catalog from MySQL (~44k brands)
- [x] Shopping cart + pharmacy orders
- [x] Admin order approval workflow
- [x] Drug interaction checks
- [x] Prescription vault + PDF API
- [x] Admin panel (doctors, medicines, orders, reports)
- [x] SSLCommerz integration (sandbox)
- [x] Daily.co video integration (needs API key)
- [x] TestDataSeeder + smoke tests (PHPUnit + Vitest)
- [x] i18n EN/বাংলা (partial — core UI)
- [x] XAMPP local dev workflow

## Still required for production launch

### 1. Server & runtime
- [ ] VPS (Ubuntu 22.04): min 4 GB RAM
- [ ] Nginx, PHP-FPM 8.2, MySQL 8, Redis
- [ ] SSL (Let's Encrypt / Cloudflare)

### 2. Environment

```env
APP_ENV=production
APP_DEBUG=false
VITE_API_URL=https://api.yourdomain.com/api/v1
CORS_ALLOWED_ORIGINS=https://yourdomain.com
ADMIN_SECRET_CODE=strong-random-secret
VITE_ADMIN_SECRET_CODE=same-as-above
FIREBASE_API_KEY=...
FIREBASE_PROJECT_ID=...
SSLC_STORE_ID=...
SSLC_STORE_PASSWORD=...
SSLC_SANDBOX=false
DAILY_API_KEY=...
```

### 3. Third-party services

| Service | Status | Providers |
|---------|--------|-----------|
| Firebase Google auth | ✅ Configured | Google Firebase Console |
| SMS / OTP | ❌ Not used | — |
| Payments | 🟡 SSLCommerz sandbox | SSLCommerz (bKash/Nagad via gateway) |
| Video calls | 🟡 Daily.co integrated | Daily.co |
| Email | ❌ Optional | Mailgun, SES |

### 4. Deploy commands

```bash
composer install --no-dev
php artisan migrate --force
php artisan db:seed --class=AdminSeeder --force
php artisan config:cache
php artisan route:cache
npm ci && npm run build
composer test
```

### 5. Always-running processes
- [ ] Nginx + PHP-FPM
- [ ] `php artisan queue:work` (when queues enabled)
- [ ] Cron: `* * * * * php artisan schedule:run`

### 6. Pre-launch testing

- [ ] Full patient flow: Google sign-in → book → order → admin approve
- [ ] Full doctor flow: Google sign-in → admin approve → prescribe → order
- [ ] Admin flow: approve doctors + orders
- [ ] Payment sandbox → live SSLCommerz switch
- [ ] Daily.co production domain + API limits
- [ ] Load test auth and catalog endpoints
- [ ] Security review / pentest

## Scale guidance

| Concurrent users | Recommendation |
|------------------|----------------|
| ~100–500 | Single VPS + Redis |
| ~10,000 | Load balancer, multiple app servers, DB replica |
| ~1,000,000 | Auto-scaling, CDN, dedicated DevOps |

## Recommended launch order

1. Deploy API + DB on staging
2. Configure Firebase for production domain
3. Test Google auth + cart + order flows
4. Switch SSLCommerz to live credentials + test IPN
5. Verify Daily.co production domain + API limits
6. Complete i18n on remaining components
7. Load test → fix bottlenecks
8. Security audit
9. Go live

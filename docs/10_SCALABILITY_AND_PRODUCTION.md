# Phase 10 — Scalability & Production

## Local development (primary)

**Windows + XAMPP** — no Docker required.

```powershell
.\start.ps1
# or start.bat
```

- Frontend: http://localhost:3000
- API: http://127.0.0.1:8000

## MVP hosting (0–5k users)

| Resource | Spec |
|----------|------|
| VPS | 2 vCPU, 4 GB RAM, 80 GB SSD |
| Region | Singapore (lower latency to BD) |
| Stack | Nginx, PHP-FPM 8.2, MySQL 8, Redis |

## Production deploy steps

1. Provision server, install PHP 8.2, Nginx, MySQL, Redis, Composer, Node
2. Clone repo, `composer install --no-dev`
3. `.env` production values:

```env
APP_ENV=production
APP_DEBUG=false
VITE_API_URL=https://api.yourdomain.com/api/v1
CORS_ALLOWED_ORIGINS=https://yourdomain.com
ADMIN_SECRET_CODE=strong-random-secret
FIREBASE_API_KEY=...
FIREBASE_PROJECT_ID=...
SSLC_STORE_ID=...
SSLC_STORE_PASSWORD=...
SSLC_SANDBOX=false
DAILY_API_KEY=...
VITE_DAILY_DOMAIN=your-subdomain.daily.co
VITE_ADMIN_SECRET_CODE=same-as-ADMIN_SECRET_CODE
```

4. `php artisan key:generate`
5. `php artisan migrate --force`
6. `php artisan db:seed --class=AdminSeeder --force`
7. `php artisan db:seed --class=BulkMedicineSeeder --force` (once)
8. `npm ci && npm run build` → serve `dist/` via Nginx
9. Queue worker + cron for scheduled tasks
10. Certbot SSL

## CI/CD

GitHub Actions (if configured): frontend lint/build, backend migrate test.

Run tests before deploy:

```powershell
composer test
npm run lint && npm run build && npm run test
```

## Performance checklist

**Laravel**
- [ ] `config:cache`, `route:cache`
- [ ] OPcache enabled
- [ ] Eager load relations on order/doctor lists

**React**
- [ ] `npm run build` for production
- [ ] Lazy-loaded routes (dashboards)
- [ ] Debounce medicine search

**MySQL**
- [ ] Indexes on `pharmacy_orders.status`, `doctors.status`

## Horizontal scale (50k+ users)

- Load balancer + multiple PHP-FPM workers
- MySQL read replica
- Redis for cache/sessions/queues
- CDN for frontend static assets

## Monitoring

- Health: `GET /up` (Laravel)
- Log auth failures, order placement, admin actions
- Monitor failed queue jobs
- Frontend `[API]` logs disabled or filtered in production builds

See [SETUP.md](./SETUP.md) for local instructions.

## Docker (optional)

`docker-compose.yml` may exist for alternative setups; **XAMPP is the documented primary path** for this project.

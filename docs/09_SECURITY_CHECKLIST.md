# Phase 9 — Security Checklist

Medical platform — patient data and prescriptions require strict controls.

## Threat model

| Threat | Mitigation status |
|--------|-------------------|
| Stolen API token | Sanctum + sessionStorage |
| Brute force login | `throttle:auth` on auth routes |
| Fake doctor registration | Admin approval + BMDC upload |
| IDOR on orders | User/patient/doctor scoped queries |
| SQL injection | Eloquent parameterized queries |
| XSS | React escaping; server validation |
| CSRF on API | Bearer tokens; `api/*` CSRF excluded |
| Prescription tampering | Signed download URLs |
| Admin impersonation | `ADMIN_SECRET_CODE` on role selection |
| Unauthorized route access | AuthGuard + RoleGuard + role middleware |

## Authentication (implemented)

- **Google-only** via Firebase ID token verification
- Sanctum personal access tokens
- Admin role requires `ADMIN_SECRET_CODE` match at `/auth/set-role`
- Seeded admin email auto-assigned on firebase login
- Logout deletes current token
- Unauthenticated API requests return **401**

## Authentication (removed / deprecated)

- Email/password login routes — **removed**
- Phone + OTP login routes — **removed**
- `AuthModal` multi-tab sign-in — **removed**
- `otps` table exists but unused

## Frontend security

- Token in `sessionStorage` (not localStorage)
- Route guards prevent cross-role access
- Firebase public keys only in Vite env (no server secrets)

## API security (implemented)

- CORS: `CORS_ALLOWED_ORIGINS` env
- Role middleware: `patient`, `doctor`, `admin`
- Rate limiting on auth endpoints
- Appointment create/join restricted to patient role

## Payment security (SSLCommerz)

- Callback URLs: `/api/v1/payment/success`, `/fail`, `/cancel`
- `payment_transactions.tran_id` is unique per attempt
- Amount verified server-side before initiating gateway
- [ ] IPN webhook validation in production
- [ ] Never log `SSLC_STORE_PASSWORD`

## API security (TODO)

- [ ] Token expiry enforcement (`SANCTUM_TOKEN_EXPIRATION`)
- [ ] Laravel Policies for order/prescription IDOR hardening
- [ ] Security headers in Nginx (CSP, HSTS, X-Frame-Options)

## Data protection

- [ ] Encrypt backups at rest
- [ ] Audit log for admin actions
- [ ] Avoid logging PHI / prescription contents
- [ ] `APP_DEBUG=false` in production

## Pre-launch checklist

1. Rotate `ADMIN_SECRET_CODE`
2. Restrict `CORS_ALLOWED_ORIGINS`
3. HTTPS everywhere
4. Firebase production authorized domains
5. `composer audit` + `npm audit`
6. Professional pentest before real patient data

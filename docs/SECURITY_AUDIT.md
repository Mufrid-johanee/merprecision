# Security audit

**Status key:** ✅ Mitigated · 🟡 Partial · ❌ Needs infra/config · ➖ N/A

| # | Attack | Status | Notes |
|---|--------|--------|-------|
| 1 | SQL injection | ✅ | Eloquent parameterized queries |
| 2 | XSS (stored) | 🟡 | React escapes; validate API inputs |
| 3 | XSS (reflected) | ✅ | JSON API |
| 4 | CSRF | ✅ | Bearer tokens; API CSRF excluded |
| 5 | IDOR (orders) | 🟡 | Scoped by patient/doctor; add Policies |
| 6 | IDOR (prescriptions) | 🟡 | Auth required |
| 7 | Broken authentication | ✅ | Firebase verify + Sanctum |
| 8 | Brute force login | ✅ | throttle:auth |
| 9 | Brute force OTP | ➖ | OTP routes removed |
| 10 | OTP flooding | ➖ | OTP not active |
| 11 | Session fixation | ✅ | New token per login |
| 12 | Weak passwords | ➖ | Email/password auth removed |
| 13 | Mass assignment | ✅ | `$fillable` on models |
| 14 | Rate limit bypass | ✅ | throttle middleware |
| 15 | DDoS | ❌ | Requires CDN/WAF |
| 16 | Missing security headers | 🟡 | Add in Nginx prod |
| 17 | CORS misconfiguration | 🟡 | Whitelist in `.env` |
| 18 | File upload abuse | 🟡 | BMDC cert: mime + 5MB limit |
| 19 | Privilege escalation | ✅ | RoleMiddleware + RoleGuard |
| 20 | Admin endpoint exposure | ✅ | role:admin + secret code |
| 21 | API key in frontend | ✅ | Only Firebase public keys in Vite |
| 22 | Token in localStorage | ✅ | sessionStorage |
| 23 | Fake doctor (BMDC) | 🟡 | Admin manual approval |
| 24 | Payment tampering | 🟡 | SSLCommerz; amount set server-side |
| 25 | Webhook forgery | 🟡 | SSLCommerz callbacks; verify IPN in prod |
| 26 | Information disclosure | 🟡 | APP_DEBUG=false in prod |
| 27 | User enumeration | ✅ | Google OAuth only |
| 28 | Default admin secret | 🟡 | Change `ADMIN_SECRET_CODE` after seed |
| 29 | Redis/MySQL exposed | ❌ | Firewall in prod |
| 30 | PHI in logs | 🟡 | Avoid logging Rx contents |
| 31 | Cross-role URL access | ✅ | AuthGuard + RoleGuard |

## Auth model (current)

- **Primary:** Firebase Google Sign-In only
- **New users:** Role selection at `/role-selection`
- **Admin:** Requires `ADMIN_SECRET_CODE` at role selection
- **Removed:** Email/password, Phone/OTP authentication

## Before go-live

1. `APP_DEBUG=false`
2. Strong unique `ADMIN_SECRET_CODE` (match in backend + `VITE_ADMIN_SECRET_CODE`)
3. Restrict `CORS_ALLOWED_ORIGINS`
4. HTTPS everywhere
5. Firebase production authorized domains
6. Run `composer audit` and `npm audit`
7. Professional pentest before real patient data

## Verdict

Baseline OWASP controls are in place for Google auth, route guards, roles, and API structure. Production security also requires HTTPS, firewall, secret rotation, and pentest before handling real patients.

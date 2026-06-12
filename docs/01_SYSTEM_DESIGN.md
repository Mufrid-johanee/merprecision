# Phase 1 — System Design

**Tool:** Google AI Studio (Gemini)  
**Output:** Product & UX specification for rural Bangladesh telemedicine.

## Mission

Connect rural Bangladeshi patients to licensed doctors via telemedicine: appointments, consultations, digital prescriptions, medicine lookup (DIMS), and pharmacy ordering—optimized for 2G/3G and low-end Android devices.

## Core problems solved

1. **Distance** — Nearest qualified doctor may be hours away.
2. **Travel cost** — Consultation without leaving village.
3. **Medicine information** — Brand/generic lookup with BDT prices.
4. **Prescription access** — Digital Rx stored and downloadable.
5. **Medicine ordering** — Cart-based pharmacy orders with admin approval.

## User personas

| Persona | Profile | Primary need |
|---------|---------|--------------|
| Rural patient | Low-end phone, 2G | Talk to doctor, get Rx, order medicines |
| Semi-urban doctor | BMDC registered | Consultations, prescribe, order for patients |
| Platform admin | Health org staff | Approve doctors & pharmacy orders |

## Patient flow (implemented)

1. Sign in with Google at `/login`
2. New users → `/role-selection` → Patient
3. Landing → Find doctors → Book appointment (SSLCommerz)
4. Patient dashboard (vitals, prescription vault, order history)
5. Medicines → browse catalog → add to cart → place order
6. Health records + BMI calculator
7. Live consultation via Daily.co (when API key configured)

## Doctor flow (implemented)

1. Sign in with Google → role Doctor → profile wizard
2. Await admin approval (`status: pending` → `approved`)
3. Physician dashboard → queue → admit → live call
4. Prescription pad with drug interaction alerts + **Add to Order**
5. Browse medicines → cart → place order for patient (requires Patient ID)
6. Online/offline toggle, earnings stats

## Admin flow (implemented)

1. Sign in with Google → Admin role + secret code (`ADMIN_SECRET_CODE`)
2. Admin Panel → **Doctors** — approve/reject/delete
3. Admin Panel → **Medicines** — CRUD catalog
4. Admin Panel → **Orders** — view all orders, approve/reject with reason
5. Admin Panel → **Reports** — revenue, appointments, feedback

## UX principles

- **Mobile-first** — Large tap targets, minimal steps
- **Low bandwidth** — Lazy-loaded routes, audio-first video
- **Bilingual** — EN / বাংলা toggle in header (partial rollout)
- **Trust** — BMDC verification, admin approval, signed Rx downloads

## Out of scope (removed)

- Email/password registration
- Phone OTP auth
- AuthModal multi-tab sign-in
- Symptom checker widget
- Hash-based routing (`#/patient`)

## Non-functional requirements

| Requirement | Target |
|-------------|--------|
| Page load (3G) | < 5s first paint |
| API response | < 500ms typical |
| Auth | Google OAuth via Firebase |
| Data residency | MySQL on controlled server |

## Related

- [06_FUNCTIONALITY_SCOPE.md](./06_FUNCTIONALITY_SCOPE.md)
- [04_FRONTEND_STRUCTURE.md](./04_FRONTEND_STRUCTURE.md)

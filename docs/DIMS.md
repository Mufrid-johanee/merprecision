# DIMS — Drug Information Management System

Integrated medicine database for Bangladesh with catalog browse, search, interactions, and cart integration.

## Features

| Feature | API endpoint | Frontend |
|---------|--------------|----------|
| Paginated catalog browse | `GET /api/v1/medicines/catalog` | `MedicineDatabaseApp` |
| Brand/generic search | `GET /api/v1/medicines/search?q=` | PrescriptionPad, DIMS |
| Drug class browser | `GET /api/v1/medicines/classes` | Catalog filters |
| Medicines by class | `GET /api/v1/medicines/by-class?class=` | — |
| Brand detail + alternatives | `GET /api/v1/medicines/brands/{id}` | Detail modals |
| Generic monograph | `GET /api/v1/medicines/generics/{id}` | — |
| Interaction checker | `POST /api/v1/medicines/interactions` | PrescriptionPad |
| Prescription validation | `POST /api/v1/medicines/validate-prescription` | PrescriptionPad |
| Drug interaction check (doctor) | `GET /api/v1/drug-interactions/check` | PrescriptionPad |
| Add to cart | `POST /api/v1/cart/items` | MedicineDatabaseApp, PrescriptionPad |

## Catalog API

```
GET /api/v1/medicines/catalog?q=paracetamol&class=Analgesic&page=1&per_page=48
```

Returns paginated generics with brand variants and BDT prices from `medicine_brands.price_bdt`.

## Monograph fields (per generic)

- Indications, contraindications
- Adult & pediatric dosage
- Side effects, precautions, storage
- Pregnancy category, lactation safety
- ATC code

## Brand fields

- Brand name, form, strength, manufacturer
- Pack size, price (BDT)
- OTC flag, availability

## Database

| Table | Purpose |
|-------|---------|
| `medicines` | Generics + DIMS monograph |
| `medicine_brands` | Brands with `price_bdt` |
| `drug_interactions` | Generic pair interactions |

### Seeders

```powershell
.\artisan.ps1 db:seed --class=MedicineSeeder --force
npm run generate:medicines
.\artisan.ps1 db:seed --class=BulkMedicineSeeder --force
.\artisan.ps1 db:seed --class=DrugInteractionSeeder --force
```

## Cart integration

1. User selects brand variant in catalog modal
2. `POST /cart/items` with `medicine_brand_id` and `quantity`
3. Price snapshot stored in `cart_items.price_at_addition`
4. Checkout via `POST /orders`

## Prescription safety flow

1. Doctor adds medicines in **Prescription Pad** (live call)
2. `drug-interactions/check` validates pairs
3. Major interactions require override reason
4. `validate-prescription` before submitting Rx
5. **Add to Order** pushes medicine into cart for patient checkout

## Static catalog (deprecated)

`public/data/medicines-catalog.json` and `VITE_USE_MOCK_DATA` are **no longer used** by the main UI. The live catalog reads from MySQL via `/medicines/catalog`.

## Admin medicine management

Admin Panel → Medicines tab → CRUD via `/admin/medicines` endpoints.

## Try it

1. Sign in with Google at `/login` (e.g. rahim.uddin.test@gmail.com after TestDataSeeder)
2. Navigate to `/patient/medicines` or Header → **Medicines**
3. Search or browse catalog
4. Click a generic → select brand → **Add to Cart**
5. Floating cart button → **Place Order**

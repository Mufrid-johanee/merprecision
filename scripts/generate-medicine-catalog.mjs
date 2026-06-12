/**
 * Generates ~30,000 Bangladesh medicine catalog entries.
 * Run: node scripts/generate-medicine-catalog.mjs
 *
 * Outputs:
 *   public/data/medicines-catalog.json          — frontend (Vite static)
 *   database/seeders/data/medicines_bulk.json   — Laravel bulk seeder
 */
import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { COMPANIES, DRUG_POOL } from './data/bd-drug-generics.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const TARGET_VARIANTS = 50_000;
const BASE_ADDED_AT = 1704067200000;

const OUT_FRONTEND = join(ROOT, 'public/data/medicines-catalog.json');
const OUT_BACKEND = join(ROOT, 'database/seeders/data/medicines_bulk.json');

function genId(index) {
  const base = (BASE_ADDED_AT + index).toString(36);
  const suffix = ((index * 7919 + 104729) % 1679616).toString(36).slice(0, 5).padStart(5, '0');
  return base + suffix;
}

function defaultIndications(category) {
  const map = {
    Antibiotic: ['Bacterial infection', 'Respiratory infection', 'UTI'],
    Analgesic: ['Pain', 'Fever', 'Headache'],
    NSAID: ['Pain', 'Inflammation', 'Fever'],
    Antihypertensive: ['Hypertension', 'Cardiovascular risk'],
    Antidiabetic: ['Type 2 diabetes', 'Hyperglycemia'],
    Cardiovascular: ['Heart disease', 'Hypertension'],
    Gastrointestinal: ['GERD', 'Peptic ulcer', 'Nausea'],
    Respiratory: ['Asthma', 'COPD', 'Bronchospasm'],
    Neurological: ['Epilepsy', 'Neuropathic pain'],
    Psychiatric: ['Depression', 'Anxiety', 'Psychosis'],
    Hormonal: ['Hormone replacement', 'Contraception'],
    Dermatological: ['Skin infection', 'Eczema', 'Dermatitis'],
    Ophthalmic: ['Eye infection', 'Glaucoma'],
    ENT: ['Allergic rhinitis', 'Nasal congestion'],
    'Nutritional/Vitamin': ['Vitamin deficiency', 'Nutritional support'],
    Oncology: ['Cancer', 'Chemotherapy support'],
    Immunological: ['Transplant rejection', 'Autoimmune disease'],
    Urological: ['Benign prostatic hyperplasia', 'Erectile dysfunction'],
    'Surgical/Anesthesia': ['Anesthesia', 'Sedation'],
    Vaccine: ['Immunization', 'Disease prevention'],
    Antiviral: ['Viral infection', 'Herpes'],
    Antifungal: ['Fungal infection', 'Candidiasis'],
    Antiparasitic: ['Helminthiasis', 'Malaria'],
    Other: ['Allergy', 'General symptoms'],
  };
  return map[category] ?? ['General therapeutic use'];
}

function expandGeneric(entry, startIndex, perGenericTarget) {
  const [generic, generic_group, category, requiresPrescription, brandSeeds, strengths, forms] = entry;
  const indications = defaultIndications(category);
  const results = [];
  const seen = new Set();
  const inn = generic.split('+')[0].trim();

  const push = (brand, strength, form, company) => {
    if (results.length >= perGenericTarget) return;
    const key = `${brand}|${generic}|${strength}|${form}|${company}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push({
      id: genId(startIndex + results.length),
      brand,
      generic,
      strength,
      form,
      company,
      generic_group,
      indications,
      category,
      requiresPrescription,
      addedAt: BASE_ADDED_AT + (startIndex + results.length) * 3600,
    });
  };

  for (const company of COMPANIES) {
    for (const brand of brandSeeds) {
      for (const strength of strengths) {
        for (const form of forms) {
          push(brand, strength, form, company);
          if (results.length >= perGenericTarget) return results;
        }
      }
    }
  }

  for (const company of COMPANIES) {
    for (const strength of strengths) {
      for (const form of forms) {
        push(inn, strength, form, company);
        push(`${inn} ${form}`, strength, form, company);
        if (results.length >= perGenericTarget) return results;
      }
    }
  }

  let idx = 0;
  while (results.length < perGenericTarget && idx < 50000) {
    const company = COMPANIES[idx % COMPANIES.length];
    const strength = strengths[idx % strengths.length];
    const form = forms[idx % forms.length];
    const brand = brandSeeds[idx % brandSeeds.length];
    push(`${brand}-${strength.replace(/\s/g, '')}`, strength, form, company);
    push(`${inn} ${company.split(' ')[0]}`, strength, form, company);
    idx += 1;
  }

  return results.slice(0, perGenericTarget);
}

function buildCatalog() {
  const perGeneric = Math.ceil(TARGET_VARIANTS / DRUG_POOL.length);
  const genericMap = new Map();
  let variantCount = 0;

  for (const entry of DRUG_POOL) {
    const [genericName] = entry;
    const batch = expandGeneric(entry, variantCount, perGeneric);
    if (!genericMap.has(genericName)) {
      const first = batch[0];
      genericMap.set(genericName, {
        id: `gen-${genericName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`,
        generic: genericName,
        generic_group: first.generic_group,
        category: first.category,
        indications: first.indications,
        requiresPrescription: first.requiresPrescription,
        variants: [],
      });
    }
    const g = genericMap.get(genericName);
    for (const v of batch) {
      g.variants.push({
        id: v.id,
        brand: v.brand,
        strength: v.strength,
        form: v.form,
        company: v.company,
        price_bdt: Math.round(8 + (v.brand.length * 3 + v.strength.length * 2) % 450),
        pack_size: v.form.includes('Injection') ? '1 vial' : '10 units',
      });
      variantCount += 1;
      if (variantCount >= TARGET_VARIANTS) break;
    }
    if (variantCount >= TARGET_VARIANTS) break;
  }

  const generics = [...genericMap.values()];
  return { generics, variantCount };
}

function toBackendFormat(generics) {
  return {
    generics: generics.map((g) => ({
      generic_name: g.generic,
      drug_class: g.generic_group,
      indications: g.indications.join(', ') + '.',
      contraindications: 'Known hypersensitivity. Consult physician before use.',
      dosage_adult: 'As directed by physician.',
      dosage_pediatric: 'As directed by pediatrician.',
      side_effects: 'See product leaflet.',
      precautions: 'Use as prescribed.',
      storage: 'Below 30°C, dry place.',
      pregnancy_category: g.requiresPrescription ? 'C' : 'B',
      lactation_safe: !g.requiresPrescription,
      atc_code: null,
      brands: g.variants.map((v) => ({
        brand_name: v.brand,
        dosage_form: v.form,
        strength: v.strength,
        manufacturer: v.company,
        pack_size: v.pack_size,
        price_bdt: v.price_bdt,
        is_otc: !g.requiresPrescription,
      })),
    })),
  };
}

function main() {
  console.log(`Generating ~${TARGET_VARIANTS.toLocaleString()} medicine variants from ${DRUG_POOL.length} generic templates...`);
  const { generics, variantCount } = buildCatalog();

  const catalogMeta = {
    version: '50000-v1',
    generatedAt: new Date().toISOString(),
    genericCount: generics.length,
    variantCount,
    generics,
  };

  mkdirSync(dirname(OUT_FRONTEND), { recursive: true });
  mkdirSync(dirname(OUT_BACKEND), { recursive: true });

  writeFileSync(OUT_FRONTEND, JSON.stringify(catalogMeta), 'utf8');
  writeFileSync(OUT_BACKEND, JSON.stringify(toBackendFormat(generics)), 'utf8');

  const feSize = (JSON.stringify(catalogMeta).length / 1024 / 1024).toFixed(2);
  const beSize = (JSON.stringify(toBackendFormat(generics)).length / 1024 / 1024).toFixed(2);

  console.log('Catalog generated successfully');
  console.log(`  Frontend: ${OUT_FRONTEND} (${feSize} MB)`);
  console.log(`  Backend:  ${OUT_BACKEND} (${beSize} MB)`);
  console.log(`  Generics: ${generics.length.toLocaleString()}`);
  console.log(`  Variants: ${variantCount.toLocaleString()}`);
}

main();

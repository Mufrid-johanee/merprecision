/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Offline DIMS catalog — mirrors database/seeders/data/dims_catalog.php
 */

import type {
  DimsBrand,
  DimsGeneric,
  DimsInteraction,
  PrescriptionLineItem,
  PrescriptionValidation,
} from '../types/dims';

type BrandInput = {
  brand_name: string;
  dosage_form: string;
  strength: string;
  manufacturer: string;
  pack_size?: string;
  price_bdt?: number;
};

type CatalogGeneric = Omit<DimsGeneric, 'brands' | 'interactions'> & {
  brands: BrandInput[];
};

const CATALOG: CatalogGeneric[] = [
  {
    id: 1,
    generic_name: 'Paracetamol',
    drug_class: 'Analgesic & Antipyretic',
    atc_code: 'N02BE01',
    indications: 'Fever, mild to moderate pain, headache, body ache.',
    contraindications: 'Severe hepatic impairment.',
    dosage_adult: '500mg–1g every 4–6 hours; max 4g/day.',
    dosage_pediatric: '10–15 mg/kg every 4–6 hours.',
    side_effects: 'Rare: hepatotoxicity with overdose.',
    precautions: 'Avoid alcohol. Check combined paracetamol products.',
    storage: 'Below 30°C, dry place.',
    pregnancy_category: 'B',
    lactation_safe: true,
    brands: [
      { brand_name: 'Napa', dosage_form: 'Tablet', strength: '500mg', manufacturer: 'Beximco', pack_size: '10 tabs', price_bdt: 12 },
      { brand_name: 'Ace', dosage_form: 'Tablet', strength: '500mg', manufacturer: 'Square', pack_size: '10 tabs', price_bdt: 10 },
      { brand_name: 'Fast', dosage_form: 'Tablet', strength: '500mg', manufacturer: 'Acme', pack_size: '10 tabs', price_bdt: 8 },
    ],
  },
  {
    id: 2,
    generic_name: 'Amoxicillin',
    drug_class: 'Antibiotic - Penicillin',
    atc_code: 'J01CA04',
    indications: 'Respiratory, ENT, UTI, skin infections.',
    contraindications: 'Penicillin allergy.',
    dosage_adult: '500mg every 8 hours.',
    dosage_pediatric: '20–40 mg/kg/day divided.',
    side_effects: 'Diarrhea, rash.',
    precautions: 'Complete full antibiotic course.',
    storage: 'Below 25°C.',
    pregnancy_category: 'B',
    lactation_safe: true,
    brands: [
      { brand_name: 'Moxacil', dosage_form: 'Capsule', strength: '500mg', manufacturer: 'Beximco', pack_size: '12 caps', price_bdt: 84 },
      { brand_name: 'Fimoxyl', dosage_form: 'Capsule', strength: '250mg', manufacturer: 'Square', pack_size: '12 caps', price_bdt: 52 },
    ],
  },
  {
    id: 3,
    generic_name: 'Metformin',
    drug_class: 'Antidiabetic - Biguanide',
    indications: 'Type 2 diabetes.',
    contraindications: 'eGFR <30.',
    dosage_adult: '500mg BD with meals.',
    side_effects: 'GI upset.',
    precautions: 'Hold before contrast studies.',
    storage: 'Below 30°C.',
    pregnancy_category: 'B',
    lactation_safe: true,
    brands: [
      { brand_name: 'Comet', dosage_form: 'Tablet', strength: '850mg', manufacturer: 'Square', price_bdt: 45 },
      { brand_name: 'Glucomin', dosage_form: 'Tablet', strength: '500mg', manufacturer: 'Beximco', price_bdt: 28 },
    ],
  },
  {
    id: 4,
    generic_name: 'Amlodipine',
    drug_class: 'Antihypertensive - CCB',
    indications: 'Hypertension, angina.',
    dosage_adult: '5mg once daily.',
    side_effects: 'Edema, flushing.',
    pregnancy_category: 'C',
    lactation_safe: false,
    brands: [
      { brand_name: 'Camlodin', dosage_form: 'Tablet', strength: '5mg', manufacturer: 'Square', price_bdt: 120 },
      { brand_name: 'Avolan', dosage_form: 'Tablet', strength: '5mg', manufacturer: 'Beximco', price_bdt: 110 },
    ],
  },
  {
    id: 5,
    generic_name: 'Omeprazole',
    drug_class: 'Antiulcerant - PPI',
    indications: 'GERD, peptic ulcer.',
    dosage_adult: '20mg daily before breakfast.',
    side_effects: 'Headache, diarrhea.',
    pregnancy_category: 'C',
    lactation_safe: true,
    brands: [
      { brand_name: 'Seclo', dosage_form: 'Capsule', strength: '20mg', manufacturer: 'Square', price_bdt: 98 },
      { brand_name: 'Losectil', dosage_form: 'Capsule', strength: '20mg', manufacturer: 'Eskayef', price_bdt: 85 },
    ],
  },
  {
    id: 6,
    generic_name: 'Warfarin',
    drug_class: 'Anticoagulant',
    indications: 'AF, DVT/PE.',
    contraindications: 'Active bleeding, pregnancy.',
    dosage_adult: 'Per INR target.',
    precautions: 'Many drug interactions — monitor INR.',
    pregnancy_category: 'X',
    lactation_safe: false,
    brands: [{ brand_name: 'Warin', dosage_form: 'Tablet', strength: '5mg', manufacturer: 'Orion', price_bdt: 90 }],
  },
  {
    id: 7,
    generic_name: 'Aspirin',
    drug_class: 'Antiplatelet & NSAID',
    indications: 'Low-dose CV prevention; analgesic at higher dose.',
    contraindications: 'Active ulcer, children with viral illness.',
    dosage_adult: '75mg daily (CV).',
    pregnancy_category: 'D',
    lactation_safe: false,
    brands: [{ brand_name: 'Ecosprin', dosage_form: 'Tablet', strength: '75mg', manufacturer: 'Acme', price_bdt: 25 }],
  },
  {
    id: 8,
    generic_name: 'Atorvastatin',
    drug_class: 'Lipid Lowering - Statin',
    indications: 'Hyperlipidemia.',
    dosage_adult: '10–20mg evening.',
    side_effects: 'Myalgia.',
    pregnancy_category: 'X',
    brands: [
      { brand_name: 'Anerva', dosage_form: 'Tablet', strength: '10mg', manufacturer: 'Beximco', price_bdt: 180 },
      { brand_name: 'Atova', dosage_form: 'Tablet', strength: '20mg', manufacturer: 'Square', price_bdt: 220 },
    ],
  },
  {
    id: 9,
    generic_name: 'Azithromycin',
    drug_class: 'Antibiotic - Macrolide',
    indications: 'RTI, atypical pneumonia.',
    dosage_adult: '500mg day 1 then 250mg ×4 days.',
    pregnancy_category: 'B',
    brands: [{ brand_name: 'Zimax', dosage_form: 'Tablet', strength: '500mg', manufacturer: 'Square', price_bdt: 95 }],
  },
  {
    id: 10,
    generic_name: 'Losartan Potassium',
    drug_class: 'Antihypertensive - ARB',
    indications: 'Hypertension, diabetic nephropathy.',
    dosage_adult: '50mg daily.',
    pregnancy_category: 'D',
    brands: [{ brand_name: 'Osaver', dosage_form: 'Tablet', strength: '50mg', manufacturer: 'Square', price_bdt: 150 }],
  },
  {
    id: 11,
    generic_name: 'Ibuprofen',
    drug_class: 'NSAID',
    indications: 'Pain, inflammation, fever.',
    dosage_adult: '400mg every 6–8h with food.',
    brands: [{ brand_name: 'Brufen', dosage_form: 'Tablet', strength: '400mg', manufacturer: 'Abbott', price_bdt: 30 }],
  },
  {
    id: 12,
    generic_name: 'Salbutamol',
    drug_class: 'Bronchodilator - Beta 2 Agonist',
    indications: 'Asthma, COPD.',
    brands: [{ brand_name: 'Ventolin', dosage_form: 'Inhaler', strength: '100mcg', manufacturer: 'GSK', price_bdt: 450 }],
  },
];

const INTERACTIONS: { a: string; b: string; severity: 'minor' | 'moderate' | 'major'; description: string }[] = [
  { a: 'Warfarin', b: 'Aspirin', severity: 'major', description: 'Significantly increased bleeding risk.' },
  { a: 'Atorvastatin', b: 'Azithromycin', severity: 'moderate', description: 'Increased statin exposure — myopathy risk.' },
  { a: 'Amlodipine', b: 'Losartan Potassium', severity: 'moderate', description: 'Additive hypotension.' },
  { a: 'Ibuprofen', b: 'Aspirin', severity: 'moderate', description: 'May reduce cardioprotective aspirin effect.' },
  { a: 'Ibuprofen', b: 'Losartan Potassium', severity: 'moderate', description: 'Reduced ARB renal protection.' },
];

let brandIdSeq = 1;
const ALL_BRANDS: DimsBrand[] = [];

for (const gen of CATALOG) {
  for (const b of gen.brands) {
    ALL_BRANDS.push({
      id: brandIdSeq++,
      ...b,
      is_otc: true,
      is_available: true,
      medicine: { ...gen, brands: undefined },
    });
  }
}

function genericByName(name: string) {
  return CATALOG.find((g) => g.generic_name === name);
}

export function dimsSearchBrands(query: string, drugClass?: string): DimsBrand[] {
  const q = query.toLowerCase();
  return ALL_BRANDS.filter((b) => {
    const matchClass = !drugClass || b.medicine?.drug_class.toLowerCase().includes(drugClass.toLowerCase());
  const matchQ =
      b.brand_name.toLowerCase().includes(q) ||
      b.manufacturer.toLowerCase().includes(q) ||
      b.medicine?.generic_name.toLowerCase().includes(q) ||
      b.medicine?.drug_class.toLowerCase().includes(q);
    return matchClass && matchQ;
  });
}

export function dimsGetBrand(id: number): { brand: DimsBrand; alternatives: DimsBrand[] } | null {
  const brand = ALL_BRANDS.find((b) => b.id === id);
  if (!brand) return null;
  const alternatives = ALL_BRANDS.filter(
    (b) => b.medicine?.generic_name === brand.medicine?.generic_name && b.id !== id
  );
  return { brand, alternatives };
}

export function dimsGetGeneric(id: number): DimsGeneric | null {
  const gen = CATALOG.find((g) => g.id === id);
  if (!gen) return null;
  const brands = ALL_BRANDS.filter((b) => b.medicine?.id === id);
  const interactions = INTERACTIONS.filter((ix) => ix.a === gen.generic_name || ix.b === gen.generic_name).map(
    (ix) => ({
      severity: ix.severity,
      with_generic: ix.a === gen.generic_name ? ix.b : ix.a,
      description: ix.description,
    })
  );
  return { ...gen, brands, interactions };
}

export function dimsListDrugClasses(): string[] {
  return [...new Set(CATALOG.map((g) => g.drug_class))].sort();
}

export function dimsByDrugClass(drugClass: string): DimsGeneric[] {
  return CATALOG.filter((g) => g.drug_class.toLowerCase().includes(drugClass.toLowerCase())).map((g) => ({
    ...g,
    brands: ALL_BRANDS.filter((b) => b.medicine?.id === g.id),
  }));
}

export function dimsCheckInteractions(brandIds: number[]): DimsInteraction[] {
  const brands = ALL_BRANDS.filter((b) => brandIds.includes(b.id));
  const generics = [...new Set(brands.map((b) => b.medicine?.generic_name).filter(Boolean))];
  const results: DimsInteraction[] = [];

  for (const ix of INTERACTIONS) {
    if (generics.includes(ix.a) && generics.includes(ix.b)) {
      results.push({
        severity: ix.severity,
        conflict: `${ix.a} + ${ix.b}`,
        description: ix.description,
        recommendation:
          ix.severity === 'major'
            ? 'Avoid combination.'
            : ix.severity === 'moderate'
              ? 'Use with caution.'
              : 'Monitor patient.',
      });
    }
  }
  return results;
}

export function dimsValidatePrescription(items: PrescriptionLineItem[]): PrescriptionValidation {
  const interactions = dimsCheckInteractions(items.map((i) => i.medicine_brand_id));
  const major = interactions.filter((i) => i.severity === 'major');
  const moderate = interactions.filter((i) => i.severity === 'moderate');
  return {
    safe: major.length === 0,
    can_prescribe: major.length === 0,
    interactions,
    summary: {
      major_count: major.length,
      moderate_count: moderate.length,
      minor_count: interactions.filter((i) => i.severity === 'minor').length,
    },
  };
}

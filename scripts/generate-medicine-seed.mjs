/**
 * Generates exactly 2000 Bangladesh medicine seed records.
 * Run: node scripts/generate-medicine-seed.mjs
 */
import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = join(__dirname, '../src/components/dims/medicineSeedData.ts');
const TARGET = 2000;
const BASE_ADDED_AT = 1704067200000;

const COMPANIES = [
  'Square Pharmaceuticals PLC.',
  'Beximco Pharmaceuticals Ltd.',
  'Incepta Pharmaceuticals Ltd.',
  'Opsonin Pharma Ltd.',
  'Renata Ltd.',
  'ACI Ltd.',
  'Eskayef Pharmaceuticals Ltd.',
  'Aristopharma Ltd.',
  'Acme Laboratories Ltd.',
  'Radiant Pharmaceuticals Ltd.',
  'Healthcare Pharmaceuticals Ltd.',
  'General Pharmaceuticals Ltd.',
  'Orion Pharma Ltd.',
  'Drug International Ltd.',
  'Sun Pharmaceutical (Bangladesh) Ltd.',
  'Albion Laboratories Ltd.',
  'SK+F Pharmaceuticals Ltd.',
  'Nuvista Pharma Ltd.',
  'Beacon Pharmaceuticals Ltd.',
  'Popular Pharmaceuticals Ltd.',
];

function genId(index) {
  const base = (BASE_ADDED_AT + index).toString(36);
  const suffix = ((index * 7919 + 104729) % 1679616).toString(36).slice(0, 4).padStart(4, '0');
  return base + suffix;
}

const v = (brand, strength, form, company) => ({ brand, strength, form, company });

function expandVariants(tmpl, target) {
  const out = [...tmpl.variants];
  const seen = new Set(out.map((x) => `${x.brand}|${x.strength}|${x.form}|${x.company}`));
  const strengths = tmpl.strengths ?? ['500mg'];
  const forms = tmpl.forms ?? ['Tablet'];
  let guard = 0;
  while (out.length < target && guard++ < 5000) {
    const strength = strengths[out.length % strengths.length];
    const form = forms[Math.floor(out.length / strengths.length) % forms.length];
    const company = COMPANIES[out.length % COMPANIES.length];
    const brand = tmpl.variants[out.length % tmpl.variants.length].brand;
    const key = `${brand}|${strength}|${form}|${company}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ brand, strength, form, company });
      continue;
    }
    const innBrand = tmpl.generic.split('+')[0].trim();
    const innKey = `${innBrand}|${strength}|${form}|${company}`;
    if (!seen.has(innKey)) {
      seen.add(innKey);
      out.push({ brand: innBrand, strength, form, company });
    }
  }
  return out.slice(0, target);
}

function tpl(generic, generic_group, category, indications, requiresPrescription, variants, opts = {}) {
  const target = opts.target ?? 25;
  const base = {
    generic,
    generic_group,
    category,
    indications,
    requiresPrescription,
    variants,
    strengths: opts.strengths,
    forms: opts.forms,
  };
  return { ...base, variants: expandVariants(base, target) };
}

const TEMPLATES = [
  tpl('Paracetamol', 'Analgesic & Antipyretic', 'Analgesic', ['Fever', 'Mild to moderate pain', 'Headache', 'Body ache'], false, [
    v('Napa', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
    v('Ace', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Fast', '500mg', 'Tablet', 'Acme Laboratories Ltd.'),
    v('Renova', '120mg/5ml', 'Syrup', 'Opsonin Pharma Ltd.'),
  ], { strengths: ['500mg', '250mg', '1000mg', '120mg/5ml', '250mg/5ml'], forms: ['Tablet', 'Syrup', 'Suspension', 'Chewable Tablet', 'Suppository'], target: 25 }),
  tpl('Tramadol', 'Opioid Analgesic', 'Analgesic', ['Moderate to severe pain', 'Post-operative pain'], true, [
    v('Tramadol', '50mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Tramadol', '100mg', 'SR Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['50mg', '100mg'], forms: ['Capsule', 'SR Tablet', 'Injection'], target: 25 }),
  tpl('Paracetamol + Tramadol', 'Combination Analgesic', 'Analgesic', ['Moderate to severe pain'], true, [
    v('Ultracet', '325mg/37.5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Tramacet', '325mg/37.5mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Paracetamol + Codeine', 'Combination Analgesic', 'Analgesic', ['Moderate pain', 'Cough with pain'], true, [
    v('Sedilol', '500mg/8mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Codipar', '500mg/8mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Ibuprofen', 'NSAID', 'NSAID', ['Pain', 'Fever', 'Inflammation', 'Dysmenorrhea'], false, [
    v('Brufen', '400mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Ibufen', '400mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['200mg', '400mg', '600mg', '100mg/5ml'], forms: ['Tablet', 'Suspension'], target: 25 }),
  tpl('Diclofenac Sodium', 'NSAID', 'NSAID', ['Pain', 'Inflammation', 'Arthritis'], true, [
    v('Dclofen', '50mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Diclofen', '50mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
    v('Diclofen', '1%', 'Gel', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['50mg', '75mg', '1%'], forms: ['Tablet', 'SR Tablet', 'Gel', 'IM Injection'], target: 25 }),
  tpl('Naproxen', 'NSAID', 'NSAID', ['Pain', 'Inflammation', 'Arthritis', 'Gout'], true, [
    v('Naproxen', '250mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Naproxen', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Aceclofenac', 'NSAID', 'NSAID', ['Pain', 'Osteoarthritis', 'Rheumatoid arthritis'], true, [
    v('Acedol', '100mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Aceclofenac', '100mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Aspirin', 'Antiplatelet & NSAID', 'NSAID', ['Cardiovascular prevention', 'Pain', 'Fever'], false, [
    v('Ecosprin', '75mg', 'Tablet', 'Acme Laboratories Ltd.'),
    v('Aspegic', '300mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
  ], { strengths: ['75mg', '150mg', '300mg'], forms: ['Tablet'], target: 22 }),
  tpl('Mefenamic Acid', 'NSAID', 'NSAID', ['Dysmenorrhea', 'Pain', 'Menorrhagia'], true, [
    v('Mefenamic', '500mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Mefenamic', '500mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Amoxicillin', 'Antibiotic - Penicillin', 'Antibiotic', ['Respiratory infection', 'ENT infection', 'UTI', 'Skin infection'], true, [
    v('Moxacil', '500mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
    v('Fimoxyl', '500mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Amoxil', '250mg/5ml', 'Suspension', 'SK+F Pharmaceuticals Ltd.'),
  ], { strengths: ['250mg', '500mg', '250mg/5ml', '125mg/5ml'], forms: ['Capsule', 'Suspension', 'Powder for Suspension'], target: 25 }),
  tpl('Amoxicillin + Clavulanic Acid', 'Antibiotic - Penicillin Combination', 'Antibiotic', ['Resistant respiratory infection', 'Sinusitis', 'UTI'], true, [
    v('Moxiclav', '625mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
    v('Clavamox', '625mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
  ], { strengths: ['625mg', '228mg/5ml'], forms: ['Tablet', 'Powder for Suspension'], target: 25 }),
  tpl('Azithromycin', 'Antibiotic - Macrolide', 'Antibiotic', ['Respiratory infection', 'Skin infection', 'Typhoid'], true, [
    v('Azithrocin', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
    v('Zithrin', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
  ], { strengths: ['500mg', '200mg/5ml'], forms: ['Tablet', 'Suspension'], target: 25 }),
  tpl('Ciprofloxacin', 'Antibiotic - Fluoroquinolone', 'Antibiotic', ['UTI', 'Typhoid', 'GI infection'], true, [
    v('Ciprocin', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Quinox', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['250mg', '500mg', '750mg'], forms: ['Tablet'], target: 25 }),
  tpl('Cefixime', 'Antibiotic - Cephalosporin 3rd Gen', 'Antibiotic', ['Respiratory infection', 'UTI', 'Typhoid'], true, [
    v('Cefspan', '200mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Cefixime', '200mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['200mg', '100mg/5ml'], forms: ['Capsule', 'Tablet', 'Powder for Suspension'], target: 25 }),
  tpl('Ceftriaxone', 'Antibiotic - Cephalosporin 3rd Gen', 'Antibiotic', ['Severe infection', 'Meningitis', 'Typhoid'], true, [
    v('Oframax', '1g', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Intacef', '1g', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { strengths: ['500mg', '1g', '2g'], forms: ['Injection', 'IV Injection', 'IM Injection'], target: 25 }),
  tpl('Cefuroxime', 'Antibiotic - Cephalosporin 2nd Gen', 'Antibiotic', ['Respiratory infection', 'Skin infection', 'UTI'], true, [
    v('Cefuroxime', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Cefuroxime', '750mg', 'Injection', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Cefpodoxime', 'Antibiotic - Cephalosporin 3rd Gen', 'Antibiotic', ['Respiratory infection', 'UTI', 'Skin infection'], true, [
    v('Cefpodoxime', '200mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Cefpodoxime', '100mg/5ml', 'Suspension', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Levofloxacin', 'Antibiotic - Fluoroquinolone', 'Antibiotic', ['Respiratory infection', 'UTI', 'Prostatitis'], true, [
    v('Levofloxacin', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Levofloxacin', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Metronidazole', 'Antibiotic - Nitroimidazole', 'Antibiotic', ['Anaerobic infection', 'Amoebiasis', 'Giardiasis', 'H. pylori'], true, [
    v('Amodis', '400mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Metron', '400mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['400mg', '200mg/5ml', '500mg'], forms: ['Tablet', 'Suspension', 'IV Injection'], target: 25 }),
  tpl('Doxycycline', 'Antibiotic - Tetracycline', 'Antibiotic', ['Acne', 'Respiratory infection', 'Malaria prophylaxis'], true, [
    v('Doxina', '100mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Doxycline', '100mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Co-trimoxazole', 'Antibiotic - Sulfonamide Combination', 'Antibiotic', ['UTI', 'Respiratory infection', 'Diarrhea'], true, [
    v('Bactrim', '480mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Co-trimoxazole', '480mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['480mg', '240mg/5ml'], forms: ['Tablet', 'Suspension'], target: 22 }),
  tpl('Clindamycin', 'Antibiotic - Lincosamide', 'Antibiotic', ['Anaerobic infection', 'Skin infection', 'Dental infection'], true, [
    v('Clindamycin', '300mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Clindamycin', '600mg', 'Injection', 'Opsonin Pharma Ltd.'),
  ], { target: 20 }),
  tpl('Erythromycin', 'Antibiotic - Macrolide', 'Antibiotic', ['Respiratory infection', 'Skin infection', 'Pertussis'], true, [
    v('Erythromycin', '250mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Erythromycin', '200mg/5ml', 'Suspension', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Meropenem', 'Antibiotic - Carbapenem', 'Antibiotic', ['Severe hospital infection', 'Meningitis', 'Pneumonia'], true, [
    v('Meropen', '1g', 'IV Injection', 'Square Pharmaceuticals PLC.'),
    v('Meropenem', '500mg', 'IV Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Vancomycin', 'Antibiotic - Glycopeptide', 'Antibiotic', ['MRSA infection', 'C. difficile colitis'], true, [
    v('Vancomycin', '500mg', 'IV Injection', 'Square Pharmaceuticals PLC.'),
    v('Vancomycin', '125mg', 'Capsule', 'Opsonin Pharma Ltd.'),
  ], { target: 18 }),
  tpl('Acyclovir', 'Antiviral', 'Antiviral', ['Herpes simplex', 'Herpes zoster', 'Chickenpox'], true, [
    v('Acyclovir', '400mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Acyclovir', '5%', 'Cream', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Oseltamivir', 'Antiviral - Neuraminidase Inhibitor', 'Antiviral', ['Influenza A and B', 'Flu prophylaxis'], true, [
    v('Oseltamivir', '75mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Oseltamivir', '75mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Fluconazole', 'Antifungal - Azole', 'Antifungal', ['Candidiasis', 'Tinea infection', 'Systemic fungal infection'], true, [
    v('Flucoral', '150mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Fluconazole', '150mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['150mg', '50mg/5ml'], forms: ['Capsule', 'Suspension'], target: 22 }),
  tpl('Clotrimazole', 'Antifungal - Azole', 'Antifungal', ['Vaginal candidiasis', 'Tinea', 'Skin fungal infection'], false, [
    v('Clotrimazole', '1%', 'Cream', 'Square Pharmaceuticals PLC.'),
    v('Clotrimazole', '100mg', 'Suppository', 'Incepta Pharmaceuticals Ltd.'),
  ], { strengths: ['1%', '100mg'], forms: ['Cream', 'Suppository', 'Lotion'], target: 20 }),
  tpl('Ketoconazole', 'Antifungal - Azole', 'Antifungal', ['Tinea', 'Seborrheic dermatitis', 'Systemic fungal infection'], true, [
    v('Ketoconazole', '200mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Ketoconazole', '2%', 'Cream', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Albendazole', 'Antiparasitic - Anthelmintic', 'Antiparasitic', ['Helminthiasis', 'Pinworm', 'Neurocysticercosis'], false, [
    v('Albendazole', '400mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Albendazole', '200mg/5ml', 'Suspension', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Mebendazole', 'Antiparasitic - Anthelmintic', 'Antiparasitic', ['Pinworm', 'Roundworm', 'Hookworm'], false, [
    v('Mebendazole', '100mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Mebendazole', '100mg/5ml', 'Suspension', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Ivermectin', 'Antiparasitic - Anthelmintic', 'Antiparasitic', ['Scabies', 'Strongyloidiasis', 'Filariasis'], true, [
    v('Ivermectin', '6mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Ivermectin', '12mg', 'Tablet', 'ACI Ltd.'),
  ], { target: 18 }),
  tpl('Metformin', 'Antidiabetic - Biguanide', 'Antidiabetic', ['Type 2 diabetes', 'PCOS', 'Prediabetes'], true, [
    v('Comet', '850mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Glucomin', '500mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['500mg', '850mg', '1000mg'], forms: ['Tablet', 'SR Tablet'], target: 25 }),
  tpl('Glimepiride', 'Antidiabetic - Sulfonylurea', 'Antidiabetic', ['Type 2 diabetes'], true, [
    v('Glim', '2mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Glimepiride', '1mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['1mg', '2mg', '4mg'], forms: ['Tablet'], target: 22 }),
  tpl('Gliclazide', 'Antidiabetic - Sulfonylurea', 'Antidiabetic', ['Type 2 diabetes'], true, [
    v('Glucoryl', '80mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Gliclazide', '30mg', 'SR Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Sitagliptin', 'Antidiabetic - DPP-4 Inhibitor', 'Antidiabetic', ['Type 2 diabetes'], true, [
    v('Sitagliptin', '100mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Sitagliptin', '50mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Empagliflozin', 'Antidiabetic - SGLT2 Inhibitor', 'Antidiabetic', ['Type 2 diabetes', 'Heart failure'], true, [
    v('Empagliflozin', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Empagliflozin', '25mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Insulin Glargine', 'Antidiabetic - Insulin', 'Antidiabetic', ['Type 1 diabetes', 'Type 2 diabetes'], true, [
    v('Basalin', '100IU/ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
    v('Insulin Glargine', '100IU/ml', 'Injection', 'Square Pharmaceuticals PLC.'),
  ], { target: 18 }),
  tpl('Amlodipine', 'Antihypertensive - CCB', 'Antihypertensive', ['Hypertension', 'Angina'], true, [
    v('Camlodin', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Avolan', '5mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['2.5mg', '5mg', '10mg'], forms: ['Tablet'], target: 25 }),
  tpl('Losartan Potassium', 'Antihypertensive - ARB', 'Antihypertensive', ['Hypertension', 'Diabetic nephropathy', 'Heart failure'], true, [
    v('Osaver', '50mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Angilock', '50mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['25mg', '50mg', '100mg'], forms: ['Tablet'], target: 25 }),
  tpl('Atenolol', 'Antihypertensive - Beta Blocker', 'Antihypertensive', ['Hypertension', 'Angina', 'Arrhythmia'], true, [
    v('Atenolol', '50mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Atenolol', '25mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Bisoprolol', 'Beta Blocker', 'Cardiovascular', ['Hypertension', 'Heart failure', 'Angina'], true, [
    v('Bisoprolol', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Bisoprolol', '2.5mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Enalapril', 'Antihypertensive - ACE Inhibitor', 'Antihypertensive', ['Hypertension', 'Heart failure'], true, [
    v('Enalapril', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Enap', '5mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Ramipril', 'Antihypertensive - ACE Inhibitor', 'Antihypertensive', ['Hypertension', 'Heart failure', 'Post-MI'], true, [
    v('Ramace', '5mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Ramipril', '2.5mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Hydrochlorothiazide', 'Antihypertensive - Diuretic', 'Antihypertensive', ['Hypertension', 'Edema'], true, [
    v('HCTZ', '25mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Hydrochlorothiazide', '12.5mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Spironolactone', 'Potassium-Sparing Diuretic', 'Cardiovascular', ['Heart failure', 'Ascites', 'Hyperaldosteronism'], true, [
    v('Spironolactone', '25mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Spironolactone', '100mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Furosemide', 'Loop Diuretic', 'Cardiovascular', ['Edema', 'Heart failure', 'Renal impairment'], true, [
    v('Frusid', '40mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Furosemide', '40mg', 'Injection', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['20mg', '40mg', '80mg'], forms: ['Tablet', 'Injection'], target: 22 }),
  tpl('Atorvastatin', 'Lipid Lowering - Statin', 'Cardiovascular', ['Hyperlipidemia', 'Cardiovascular risk reduction'], true, [
    v('Anerva', '10mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
    v('Atova', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
  ], { strengths: ['10mg', '20mg', '40mg'], forms: ['Tablet'], target: 25 }),
  tpl('Clopidogrel', 'Antiplatelet', 'Cardiovascular', ['ACS', 'Post-stent', 'Stroke prevention'], true, [
    v('Clopidogrel', '75mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Clopidogrel', '75mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Warfarin', 'Anticoagulant', 'Cardiovascular', ['AF', 'DVT/PE', 'Mechanical valve'], true, [
    v('Warin', '5mg', 'Tablet', 'Orion Pharma Ltd.'),
    v('Warfarin', '2mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
  ], { strengths: ['1mg', '2mg', '5mg'], forms: ['Tablet'], target: 20 }),
  tpl('Isosorbide Mononitrate', 'Nitrate', 'Cardiovascular', ['Angina', 'Heart failure'], true, [
    v('Monoket', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Isosorbide Mononitrate', '40mg', 'SR Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Digoxin', 'Cardiac Glycoside', 'Cardiovascular', ['Heart failure', 'Atrial fibrillation'], true, [
    v('Lanoxin', '0.25mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Digoxin', '0.25mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Omeprazole', 'Antiulcerant - PPI', 'Gastrointestinal', ['GERD', 'Peptic ulcer', 'H. pylori'], true, [
    v('Seclo', '20mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Losectil', '20mg', 'Capsule', 'Eskayef Pharmaceuticals Ltd.'),
  ], { strengths: ['20mg', '40mg'], forms: ['Capsule', 'Tablet'], target: 25 }),
  tpl('Esomeprazole', 'Antiulcerant - PPI', 'Gastrointestinal', ['GERD', 'Peptic ulcer'], true, [
    v('Esomeprazole', '40mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Esomeprazole', '20mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Lansoprazole', 'Antiulcerant - PPI', 'Gastrointestinal', ['GERD', 'Peptic ulcer'], true, [
    v('Lansoprazole', '30mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Lansoprazole', '15mg', 'Capsule', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Ranitidine', 'H2 Blocker', 'Gastrointestinal', ['GERD', 'Peptic ulcer'], false, [
    v('Ranitidine', '150mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Ranitidine', '150mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Domperidone', 'Prokinetic', 'Gastrointestinal', ['Nausea', 'Vomiting', 'Gastroparesis'], true, [
    v('Motilium', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Domperidone', '10mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Metoclopramide', 'Prokinetic', 'Gastrointestinal', ['Nausea', 'Vomiting', 'GERD'], true, [
    v('Metoclopramide', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Metoclopramide', '10mg', 'Injection', 'Opsonin Pharma Ltd.'),
  ], { target: 18 }),
  tpl('Ondansetron', 'Antiemetic', 'Gastrointestinal', ['Chemotherapy nausea', 'Post-operative nausea'], true, [
    v('Ondansetron', '4mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Ondansetron', '8mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Loperamide', 'Antidiarrheal', 'Gastrointestinal', ['Acute diarrhea', 'Chronic diarrhea'], false, [
    v('Loperamide', '2mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Loperamide', '2mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Oral Rehydration Salts', 'Electrolyte Replacement', 'Gastrointestinal', ['Dehydration', 'Diarrhea', 'Heat exhaustion'], false, [
    v('ORS', 'WHO formula', 'Powder for Suspension', 'Square Pharmaceuticals PLC.'),
    v('Saline', 'WHO formula', 'Powder for Suspension', 'ACI Ltd.'),
  ], { target: 20 }),
  tpl('Salbutamol', 'Bronchodilator - Beta 2 Agonist', 'Respiratory', ['Asthma', 'COPD', 'Bronchospasm'], true, [
    v('Salbuvent', '2.5mg/2.5ml', 'Suspension', 'Square Pharmaceuticals PLC.'),
    v('Salbutamol', '100mcg/puff', 'Inhaler', 'Incepta Pharmaceuticals Ltd.'),
  ], { strengths: ['100mcg/puff', '2.5mg/2.5ml', '4mg'], forms: ['Inhaler', 'Syrup', 'Tablet'], target: 25 }),
  tpl('Montelukast', 'Leukotriene Receptor Antagonist', 'Respiratory', ['Asthma', 'Allergic rhinitis'], true, [
    v('Montair', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Lukas', '4mg', 'Chewable Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Budesonide + Formoterol', 'ICS/LABA Combination', 'Respiratory', ['Asthma', 'COPD'], true, [
    v('Budform', '200mcg/6mcg', 'Inhaler', 'Square Pharmaceuticals PLC.'),
    v('Budesonide + Formoterol', '160mcg/4.5mcg', 'Inhaler', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Cetirizine', 'Antihistamine', 'Other', ['Allergic rhinitis', 'Urticaria', 'Hay fever'], false, [
    v('Alerid', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Cetirizine', '5mg/5ml', 'Syrup', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 22 }),
  tpl('Loratadine', 'Antihistamine', 'Other', ['Allergic rhinitis', 'Urticaria'], false, [
    v('Loratadine', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Loratadine', '5mg/5ml', 'Syrup', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Chlorpheniramine', 'Antihistamine', 'ENT', ['Allergic rhinitis', 'Common cold', 'Urticaria'], false, [
    v('Piriton', '4mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Chlorpheniramine', '2mg/5ml', 'Syrup', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Levothyroxine', 'Thyroid Hormone', 'Hormonal', ['Hypothyroidism', 'Goiter'], true, [
    v('Eltroxin', '50mcg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Levothyroxine', '100mcg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { strengths: ['25mcg', '50mcg', '100mcg'], forms: ['Tablet'], target: 22 }),
  tpl('Prednisolone', 'Corticosteroid', 'Hormonal', ['Inflammation', 'Asthma', 'Autoimmune disease'], true, [
    v('Deltacortril', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Prednisolone', '5mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { strengths: ['5mg', '10mg', '20mg'], forms: ['Tablet'], target: 22 }),
  tpl('Dexamethasone', 'Corticosteroid', 'Hormonal', ['Inflammation', 'Cerebral edema', 'COVID-19 severe'], true, [
    v('Dexamethasone', '0.5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Dexamethasone', '4mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Hydrocortisone', 'Corticosteroid', 'Dermatological', ['Eczema', 'Inflammation', 'Adrenal insufficiency'], true, [
    v('Hydrocortisone', '1%', 'Cream', 'Square Pharmaceuticals PLC.'),
    v('Hydrocortisone', '100mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Betamethasone', 'Corticosteroid', 'Dermatological', ['Eczema', 'Psoriasis', 'Dermatitis'], true, [
    v('Betamethasone', '0.1%', 'Cream', 'Square Pharmaceuticals PLC.'),
    v('Betamethasone', '0.05%', 'Ointment', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Clobetasol Propionate', 'Potent Topical Corticosteroid', 'Dermatological', ['Psoriasis', 'Eczema', 'Lichen planus'], true, [
    v('Clobetasol', '0.05%', 'Cream', 'Square Pharmaceuticals PLC.'),
    v('Clobetasol', '0.05%', 'Ointment', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Mupirocin', 'Topical Antibiotic', 'Dermatological', ['Impetigo', 'Skin infection', 'MRSA nasal colonization'], true, [
    v('Mupirocin', '2%', 'Ointment', 'Square Pharmaceuticals PLC.'),
    v('Mupirocin', '2%', 'Cream', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Fusidic Acid', 'Topical Antibiotic', 'Dermatological', ['Skin infection', 'Wound infection'], true, [
    v('Fusidic Acid', '2%', 'Cream', 'Square Pharmaceuticals PLC.'),
    v('Fusidic Acid', '2%', 'Ointment', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Gentamicin', 'Aminoglycoside Antibiotic', 'Ophthalmic', ['Bacterial eye infection', 'Conjunctivitis'], true, [
    v('Gentamicin', '0.3%', 'Drops', 'Square Pharmaceuticals PLC.'),
    v('Gentamicin', '80mg/2ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Tobramycin', 'Aminoglycoside Antibiotic', 'Ophthalmic', ['Bacterial eye infection', 'Conjunctivitis'], true, [
    v('Tobramycin', '0.3%', 'Drops', 'Square Pharmaceuticals PLC.'),
    v('Tobramycin', '0.3%', 'Drops', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Timolol', 'Beta Blocker', 'Ophthalmic', ['Glaucoma', 'Ocular hypertension'], true, [
    v('Timolol', '0.5%', 'Drops', 'Square Pharmaceuticals PLC.'),
    v('Timolol', '0.25%', 'Drops', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Latanoprost', 'Prostaglandin Analog', 'Ophthalmic', ['Glaucoma', 'Ocular hypertension'], true, [
    v('Latanoprost', '0.005%', 'Drops', 'Square Pharmaceuticals PLC.'),
    v('Latanoprost', '0.005%', 'Drops', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Tamsulosin', 'Alpha Blocker', 'Urological', ['Benign prostatic hyperplasia'], true, [
    v('Tamsulosin', '0.4mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Tamsulosin', '0.4mg', 'Capsule', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Finasteride', '5-Alpha Reductase Inhibitor', 'Urological', ['Benign prostatic hyperplasia', 'Male pattern baldness'], true, [
    v('Finasteride', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Finasteride', '1mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Sildenafil', 'PDE5 Inhibitor', 'Urological', ['Erectile dysfunction', 'Pulmonary hypertension'], true, [
    v('Sildenafil', '50mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Sildenafil', '100mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Phenytoin', 'Anticonvulsant', 'Neurological', ['Epilepsy', 'Seizure prophylaxis'], true, [
    v('Eptoin', '100mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Phenytoin', '100mg', 'Capsule', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Carbamazepine', 'Anticonvulsant', 'Neurological', ['Epilepsy', 'Trigeminal neuralgia', 'Bipolar disorder'], true, [
    v('Carbamazepine', '200mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Carbamazepine', '400mg', 'SR Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Sodium Valproate', 'Anticonvulsant', 'Neurological', ['Epilepsy', 'Bipolar disorder', 'Migraine prophylaxis'], true, [
    v('Epilim', '200mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Sodium Valproate', '500mg', 'SR Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Levetiracetam', 'Anticonvulsant', 'Neurological', ['Epilepsy', 'Partial seizures'], true, [
    v('Levetiracetam', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Levetiracetam', '250mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Amitriptyline', 'Tricyclic Antidepressant', 'Psychiatric', ['Depression', 'Neuropathic pain', 'Migraine prophylaxis'], true, [
    v('Tryptanol', '25mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Amitriptyline', '10mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Sertraline', 'SSRI Antidepressant', 'Psychiatric', ['Depression', 'Anxiety', 'OCD', 'PTSD'], true, [
    v('Sertraline', '50mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Sertraline', '100mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Fluoxetine', 'SSRI Antidepressant', 'Psychiatric', ['Depression', 'OCD', 'Bulimia'], true, [
    v('Fluoxetine', '20mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Fluoxetine', '20mg', 'Capsule', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Escitalopram', 'SSRI Antidepressant', 'Psychiatric', ['Depression', 'Generalized anxiety disorder'], true, [
    v('Escitalopram', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Escitalopram', '5mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Risperidone', 'Antipsychotic', 'Psychiatric', ['Schizophrenia', 'Bipolar mania', 'Autism irritability'], true, [
    v('Risperidone', '2mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Risperidone', '1mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Olanzapine', 'Antipsychotic', 'Psychiatric', ['Schizophrenia', 'Bipolar disorder'], true, [
    v('Olanzapine', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Olanzapine', '5mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Haloperidol', 'Typical Antipsychotic', 'Psychiatric', ['Schizophrenia', 'Acute psychosis', 'Tourette syndrome'], true, [
    v('Haloperidol', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Haloperidol', '5mg/1ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Diazepam', 'Benzodiazepine', 'Neurological', ['Anxiety', 'Muscle spasm', 'Seizures', 'Alcohol withdrawal'], true, [
    v('Diazepam', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Diazepam', '10mg/2ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Clonazepam', 'Benzodiazepine', 'Neurological', ['Epilepsy', 'Panic disorder'], true, [
    v('Clonazepam', '0.5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Clonazepam', '2mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Vitamin B Complex', 'Vitamin Supplement', 'Nutritional/Vitamin', ['Vitamin B deficiency', 'Neuropathy', 'Anemia support'], false, [
    v('B-Complex', 'Standard', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Neurobion', 'Standard', 'Tablet', 'Healthcare Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Vitamin D3', 'Vitamin Supplement', 'Nutritional/Vitamin', ['Vitamin D deficiency', 'Osteoporosis', 'Rickets'], false, [
    v('D-Rise', '2000IU', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Vitamin D3', '1000IU', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Ferrous Sulfate', 'Iron Supplement', 'Nutritional/Vitamin', ['Iron deficiency anemia', 'Pregnancy anemia'], false, [
    v('FerroS', '200mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Ferrous Sulfate', '200mg', 'Syrup', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Folic Acid', 'Vitamin Supplement', 'Nutritional/Vitamin', ['Folate deficiency', 'Pregnancy', 'Megaloblastic anemia'], false, [
    v('Folic Acid', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Folic Acid', '5mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Calcium + Vitamin D3', 'Mineral Supplement', 'Nutritional/Vitamin', ['Osteoporosis', 'Calcium deficiency', 'Pregnancy'], false, [
    v('Calbo-D', '500mg/200IU', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Calcium + Vitamin D3', '500mg/400IU', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Multivitamin', 'Vitamin Supplement', 'Nutritional/Vitamin', ['General vitamin deficiency', 'Convalescence'], false, [
    v('Multivitamin', 'Standard', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Multivitamin', 'Standard', 'Syrup', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 20 }),
  tpl('Zinc Sulfate', 'Mineral Supplement', 'Nutritional/Vitamin', ['Zinc deficiency', 'Diarrhea in children', 'Immune support'], false, [
    v('Zinc Sulfate', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Zinc Sulfate', '10mg/5ml', 'Syrup', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Vitamin C', 'Vitamin Supplement', 'Nutritional/Vitamin', ['Scurvy prevention', 'Immune support', 'Wound healing'], false, [
    v('Vitamin C', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Vitamin C', '100mg/5ml', 'Syrup', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Lidocaine', 'Local Anesthetic', 'Surgical/Anesthesia', ['Local anesthesia', 'Arrhythmia', 'Pain management'], true, [
    v('Lidocaine', '2%', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Lidocaine', '5%', 'Ointment', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Ketamine', 'General Anesthetic', 'Surgical/Anesthesia', ['General anesthesia', 'Sedation', 'Pain management'], true, [
    v('Ketamine', '50mg/ml', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Ketamine', '50mg/ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Propofol', 'General Anesthetic', 'Surgical/Anesthesia', ['General anesthesia', 'Sedation for procedures'], true, [
    v('Propofol', '10mg/ml', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Propofol', '10mg/ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Adrenaline', 'Sympathomimetic', 'Surgical/Anesthesia', ['Anaphylaxis', 'Cardiac arrest', 'Bronchospasm'], true, [
    v('Adrenaline', '1mg/1ml', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Adrenaline', '1mg/1ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('BCG Vaccine', 'Live Attenuated Vaccine', 'Vaccine', ['Tuberculosis prevention'], true, [
    v('BCG', '0.05ml', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('BCG', '0.05ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Hepatitis B Vaccine', 'Recombinant Vaccine', 'Vaccine', ['Hepatitis B prevention'], true, [
    v('Hepatitis B Vaccine', '20mcg', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Hepatitis B Vaccine', '10mcg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Tetanus Toxoid Vaccine', 'Toxoid Vaccine', 'Vaccine', ['Tetanus prevention', 'Wound prophylaxis'], true, [
    v('Tetanus Toxoid', '0.5ml', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Tetanus Toxoid', '0.5ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Methotrexate', 'Antimetabolite', 'Oncology', ['Rheumatoid arthritis', 'Psoriasis', 'Cancer'], true, [
    v('Methotrexate', '2.5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Methotrexate', '50mg/2ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Tamoxifen', 'SERM', 'Oncology', ['Breast cancer', 'Breast cancer prevention'], true, [
    v('Tamoxifen', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Tamoxifen', '10mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Cyclophosphamide', 'Alkylating Agent', 'Oncology', ['Lymphoma', 'Leukemia', 'Autoimmune disease'], true, [
    v('Cyclophosphamide', '500mg', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Cyclophosphamide', '50mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Tacrolimus', 'Calcineurin Inhibitor', 'Immunological', ['Organ transplant rejection', 'Atopic dermatitis'], true, [
    v('Tacrolimus', '0.5mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Tacrolimus', '0.03%', 'Ointment', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Amlodipine + Losartan', 'Antihypertensive Combination', 'Antihypertensive', ['Hypertension'], true, [
    v('Amlozaar', '5mg/50mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Amlodipine + Losartan', '5mg/50mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Amlodipine + Atorvastatin', 'Cardiovascular Combination', 'Cardiovascular', ['Hypertension with hyperlipidemia'], true, [
    v('Amlova', '5mg/10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Amlodipine + Atorvastatin', '5mg/20mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Metformin + Glimepiride', 'Antidiabetic Combination', 'Antidiabetic', ['Type 2 diabetes'], true, [
    v('Gluconorm', '500mg/2mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Metformin + Glimepiride', '500mg/1mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Olmesartan', 'Antihypertensive - ARB', 'Antihypertensive', ['Hypertension'], true, [
    v('Olmesartan', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Olmesartan', '40mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Telmisartan', 'Antihypertensive - ARB', 'Antihypertensive', ['Hypertension', 'Cardiovascular risk reduction'], true, [
    v('Telmisartan', '40mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Telmisartan', '80mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Rosuvastatin', 'Lipid Lowering - Statin', 'Cardiovascular', ['Hyperlipidemia', 'Cardiovascular risk reduction'], true, [
    v('Rosuvastatin', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Rosuvastatin', '20mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Simvastatin', 'Lipid Lowering - Statin', 'Cardiovascular', ['Hyperlipidemia'], true, [
    v('Simvastatin', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Simvastatin', '40mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Nitroglycerin', 'Nitrate', 'Cardiovascular', ['Angina', 'Acute coronary syndrome'], true, [
    v('Nitroglycerin', '0.4mg', 'Spray', 'Square Pharmaceuticals PLC.'),
    v('Nitroglycerin', '2.6mg', 'Patch', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Pantoprazole', 'Antiulcerant - PPI', 'Gastrointestinal', ['GERD', 'Peptic ulcer', 'Zollinger-Ellison syndrome'], true, [
    v('Pantoprazole', '40mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Pantoprazole', '40mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Rabeprazole', 'Antiulcerant - PPI', 'Gastrointestinal', ['GERD', 'Peptic ulcer'], true, [
    v('Rabeprazole', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Rabeprazole', '10mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Famotidine', 'H2 Blocker', 'Gastrointestinal', ['GERD', 'Peptic ulcer'], false, [
    v('Famotidine', '20mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Famotidine', '40mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 18 }),
  tpl('Theophylline', 'Bronchodilator', 'Respiratory', ['Asthma', 'COPD'], true, [
    v('Theophylline', '200mg', 'SR Tablet', 'Square Pharmaceuticals PLC.'),
    v('Theophylline', '100mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Beclomethasone', 'Inhaled Corticosteroid', 'Respiratory', ['Asthma', 'COPD'], true, [
    v('Beclomethasone', '100mcg/puff', 'Inhaler', 'Square Pharmaceuticals PLC.'),
    v('Beclomethasone', '250mcg/puff', 'Inhaler', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Ipratropium Bromide', 'Anticholinergic Bronchodilator', 'Respiratory', ['COPD', 'Asthma'], true, [
    v('Ipratropium', '20mcg/puff', 'Inhaler', 'Square Pharmaceuticals PLC.'),
    v('Ipratropium', '250mcg/2ml', 'Suspension', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Desloratadine', 'Antihistamine', 'Other', ['Allergic rhinitis', 'Urticaria'], false, [
    v('Desloratadine', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Desloratadine', '2.5mg/5ml', 'Syrup', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Fexofenadine', 'Antihistamine', 'Other', ['Allergic rhinitis', 'Urticaria'], false, [
    v('Fexofenadine', '120mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Fexofenadine', '180mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Methylprednisolone', 'Corticosteroid', 'Hormonal', ['Inflammation', 'Autoimmune disease', 'Allergic reaction'], true, [
    v('Methylprednisolone', '4mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Methylprednisolone', '40mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Levonorgestrel', 'Progestin', 'Hormonal', ['Emergency contraception', 'Hormonal contraception'], true, [
    v('Levonorgestrel', '1.5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Levonorgestrel', '0.75mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Combined Oral Contraceptive', 'Hormonal Contraceptive', 'Hormonal', ['Contraception', 'Menstrual regulation'], true, [
    v('Ovral-L', 'Ethinyl estradiol/Levonorgestrel', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Combined OC', 'Standard', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Tranexamic Acid', 'Antifibrinolytic', 'Other', ['Menorrhagia', 'Bleeding disorders'], true, [
    v('Tranexamic Acid', '500mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Tranexamic Acid', '500mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Allopurinol', 'Xanthine Oxidase Inhibitor', 'Other', ['Gout', 'Hyperuricemia'], true, [
    v('Allopurinol', '100mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Allopurinol', '300mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Colchicine', 'Anti-gout Agent', 'Other', ['Gout', 'Familial Mediterranean fever'], true, [
    v('Colchicine', '0.5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Colchicine', '0.5mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 12 }),
  tpl('Phenobarbitone', 'Anticonvulsant', 'Neurological', ['Epilepsy', 'Status epilepticus'], true, [
    v('Phenobarbitone', '30mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Phenobarbitone', '200mg/2ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 12 }),
  tpl('Donepezil', 'Cholinesterase Inhibitor', 'Neurological', ['Alzheimer disease', 'Dementia'], true, [
    v('Donepezil', '5mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Donepezil', '10mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 12 }),
  tpl('Memantine', 'NMDA Antagonist', 'Neurological', ['Alzheimer disease', 'Moderate to severe dementia'], true, [
    v('Memantine', '10mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Memantine', '5mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 12 }),
  tpl('Carvedilol', 'Beta Blocker', 'Cardiovascular', ['Heart failure', 'Hypertension'], true, [
    v('Carvedilol', '6.25mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Carvedilol', '25mg', 'Tablet', 'Beximco Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Diltiazem', 'Calcium Channel Blocker', 'Cardiovascular', ['Hypertension', 'Angina', 'Atrial fibrillation'], true, [
    v('Diltiazem', '60mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Diltiazem', '90mg', 'SR Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Nifedipine', 'Calcium Channel Blocker', 'Antihypertensive', ['Hypertension', 'Angina'], true, [
    v('Nifedipine', '10mg', 'Capsule', 'Square Pharmaceuticals PLC.'),
    v('Nifedipine', '30mg', 'SR Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 15 }),
  tpl('Prazosin', 'Alpha Blocker', 'Antihypertensive', ['Hypertension', 'Benign prostatic hyperplasia'], true, [
    v('Prazosin', '1mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Prazosin', '2mg', 'Tablet', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 12 }),
  tpl('Hydralazine', 'Vasodilator', 'Antihypertensive', ['Hypertension', 'Heart failure'], true, [
    v('Hydralazine', '25mg', 'Tablet', 'Square Pharmaceuticals PLC.'),
    v('Hydralazine', '20mg', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 12 }),
  tpl('Filgrastim', 'Colony Stimulating Factor', 'Oncology', ['Neutropenia', 'Chemotherapy support'], true, [
    v('Filgrastim', '300mcg/0.5ml', 'Injection', 'Square Pharmaceuticals PLC.'),
    v('Filgrastim', '300mcg/0.5ml', 'Injection', 'Incepta Pharmaceuticals Ltd.'),
  ], { target: 10 }),
];

function buildMedicines() {
  const medicines = [];
  let seq = 0;
  for (const tmpl of TEMPLATES) {
    for (const variant of tmpl.variants) {
      medicines.push({
        id: genId(seq),
        brand: variant.brand,
        generic: tmpl.generic,
        strength: variant.strength,
        form: variant.form,
        company: variant.company,
        generic_group: tmpl.generic_group,
        indications: tmpl.indications,
        category: tmpl.category,
        requiresPrescription: tmpl.requiresPrescription,
        addedAt: BASE_ADDED_AT + seq * 3600000,
      });
      seq += 1;
    }
  }
  return medicines;
}

function trimOrPadToTarget(medicines) {
  if (medicines.length === TARGET) return medicines;
  if (medicines.length > TARGET) return medicines.slice(0, TARGET);

  const out = [...medicines];
  let i = 0;
  while (out.length < TARGET) {
    const src = medicines[i % medicines.length];
    const tmpl = TEMPLATES[i % TEMPLATES.length];
    const company = COMPANIES[out.length % COMPANIES.length];
    const strength = (tmpl.strengths ?? ['500mg'])[out.length % (tmpl.strengths?.length ?? 1)];
    const form = (tmpl.forms ?? ['Tablet'])[Math.floor(out.length / COMPANIES.length) % (tmpl.forms?.length ?? 1)];
    out.push({
      ...src,
      id: genId(out.length),
      brand: tmpl.generic.split('+')[0].trim(),
      company,
      strength,
      form,
      addedAt: BASE_ADDED_AT + out.length * 3600000,
    });
    i += 1;
  }
  return out;
}

function formatTsValue(value) {
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `[${value.map(formatTsValue).join(', ')}]`;
  return JSON.stringify(value);
}

function formatMedicine(m) {
  const lines = [
    '  {',
    `    id: ${formatTsValue(m.id)},`,
    `    brand: ${formatTsValue(m.brand)},`,
    `    generic: ${formatTsValue(m.generic)},`,
    `    strength: ${formatTsValue(m.strength)},`,
    `    form: ${formatTsValue(m.form)},`,
    `    company: ${formatTsValue(m.company)},`,
    `    generic_group: ${formatTsValue(m.generic_group)},`,
    `    indications: ${formatTsValue(m.indications)},`,
    `    category: ${formatTsValue(m.category)},`,
    `    requiresPrescription: ${formatTsValue(m.requiresPrescription)},`,
    `    addedAt: ${formatTsValue(m.addedAt)},`,
    '  }',
  ];
  return lines.join('\n');
}

function writeSeedFile(medicines) {
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  const body = medicines.map(formatMedicine).join(',\n');
  const content = `/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Auto-generated by scripts/generate-medicine-seed.mjs — do not edit manually.
 */

export interface Medicine {
  id: string;
  brand: string;
  generic: string;
  strength: string;
  form: string;
  company: string;
  generic_group: string;
  indications: string[];
  category: string;
  requiresPrescription: boolean;
  addedAt: number;
}

export const MEDICINE_SEED: Medicine[] = [
${body}
];
`;
  writeFileSync(OUT_PATH, content, 'utf8');
}

const raw = buildMedicines();
const medicines = trimOrPadToTarget(raw);

if (medicines.length !== TARGET) {
  throw new Error(`Expected ${TARGET} medicines, got ${medicines.length}`);
}

const ids = new Set(medicines.map((m) => m.id));
if (ids.size !== TARGET) {
  throw new Error(`Duplicate ids detected: ${TARGET - ids.size} collisions`);
}

writeSeedFile(medicines);

const uniqueGenerics = new Set(medicines.map((m) => m.generic)).size;
const uniqueCompanies = new Set(medicines.map((m) => m.company)).size;

console.log('Medicine seed generated successfully');
console.log(`  Output: ${OUT_PATH}`);
console.log(`  Count: ${medicines.length}`);
console.log(`  Unique generics: ${uniqueGenerics}`);
console.log(`  Unique companies: ${uniqueCompanies}`);
console.log(`  Templates: ${TEMPLATES.length}`);

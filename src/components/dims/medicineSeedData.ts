/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MedicineVariant {
  id: string;
  brand: string;
  strength: string;
  form: string;
  company: string;
  price_bdt: number;
  pack_size: string;
}

export interface MedicineGeneric {
  id: string;
  generic: string;
  generic_group: string;
  category: string;
  indications: string[];
  requiresPrescription: boolean;
  variants: MedicineVariant[];
}

export interface MedicineCatalogMeta {
  version: string;
  generatedAt: string;
  genericCount: number;
  variantCount: number;
  generics: MedicineGeneric[];
}

export const CATALOG_VERSION = '50000-v1';
export const CATALOG_URL = '/data/medicines-catalog.json';

let cachedCatalog: MedicineGeneric[] | null = null;

export async function loadMedicineCatalog(): Promise<MedicineGeneric[]> {
  if (cachedCatalog) return cachedCatalog;
  const res = await fetch(CATALOG_URL);
  if (!res.ok) throw new Error(`Failed to load medicine catalog (${res.status})`);
  const data = (await res.json()) as MedicineCatalogMeta;
  if (!Array.isArray(data.generics) || data.generics.length === 0) {
    throw new Error('Medicine catalog is empty or invalid');
  }
  cachedCatalog = data.generics;
  return cachedCatalog;
}

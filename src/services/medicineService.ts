/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';
import type { DimsBrand, DimsGeneric, DimsInteraction, PrescriptionLineItem, PrescriptionValidation } from '../types/dims';

export type { DimsBrand, DimsGeneric, DimsInteraction, PrescriptionLineItem, PrescriptionValidation };

export async function searchMedicines(
  query: string,
  options?: { drugClass?: string; type?: 'brand' | 'generic' | 'all' }
): Promise<DimsBrand[]> {
  const params = new URLSearchParams({ q: query });
  if (options?.drugClass) params.set('drug_class', options.drugClass);
  if (options?.type) params.set('type', options.type);
  const res = await apiRequest<DimsBrand[]>(`/medicines/search?${params}`);
  return res.data;
}

export async function getBrandDetail(id: number): Promise<DimsBrand> {
  const res = await apiRequest<DimsBrand>(`/medicines/brands/${id}`);
  return res.data;
}

export async function getGenericDetail(id: number): Promise<DimsGeneric> {
  const res = await apiRequest<DimsGeneric>(`/medicines/generics/${id}`);
  return res.data;
}

export async function listDrugClasses(): Promise<string[]> {
  const res = await apiRequest<string[]>('/medicines/classes');
  return res.data;
}

export async function getByDrugClass(drugClass: string): Promise<DimsGeneric[]> {
  const res = await apiRequest<DimsGeneric[]>(`/medicines/by-class?class=${encodeURIComponent(drugClass)}`);
  return res.data;
}

export async function checkInteractions(brandIds: number[]): Promise<DimsInteraction[]> {
  const res = await apiRequest<DimsInteraction[]>('/medicines/interactions', {
    method: 'POST',
    body: JSON.stringify({ brand_ids: brandIds }),
  });
  return res.data;
}

export async function validatePrescription(items: PrescriptionLineItem[]): Promise<PrescriptionValidation> {
  const res = await apiRequest<PrescriptionValidation>('/medicines/validate-prescription', {
    method: 'POST',
    body: JSON.stringify({ medicines: items }),
  });
  return res.data;
}

export async function getMedicineStats(): Promise<{ generics: number; brands: number; interactions?: number; drug_classes?: number }> {
  const res = await apiRequest<{ generics: number; brands: number; interactions?: number; drug_classes?: number }>('/medicines/stats');
  return res.data;
}

export type CatalogItem = {
  id: number;
  generic: string;
  category: string;
  generic_group: string;
  indications: string[];
  requiresPrescription: boolean;
  variants: { id: number; brand: string; strength: string; form: string; company: string; price_bdt: number }[];
  min_price_bdt: number;
};

export async function fetchCatalog(params?: { q?: string; class?: string; page?: number; per_page?: number }) {
  const search = new URLSearchParams();
  if (params?.q) search.set('q', params.q);
  if (params?.class) search.set('class', params.class);
  if (params?.page) search.set('page', String(params.page));
  if (params?.per_page) search.set('per_page', String(params.per_page));
  const qs = search.toString();
  const res = await apiRequest<{
    items: CatalogItem[];
    total: number;
    page: number;
    per_page: number;
    last_page: number;
  }>(`/medicines/catalog${qs ? `?${qs}` : ''}`);
  return res.data;
}

export type AdminMedicineItem = {
  id: number;
  brand_name: string;
  strength: string;
  dosage_form: string;
  manufacturer: string;
  medicine?: { generic_name: string };
};

export async function searchMedicinesPaginated(
  query: string,
  options?: { type?: 'brand' | 'generic' | 'class' | 'all'; page?: number; per_page?: number; drugClass?: string }
) {
  const params = new URLSearchParams({ q: query });
  if (options?.type) params.set('type', options.type);
  if (options?.drugClass) params.set('drug_class', options.drugClass);
  if (options?.page) params.set('page', String(options.page));
  if (options?.per_page) params.set('per_page', String(options.per_page));
  const res = await apiRequest<{
    medicines: Array<Record<string, unknown>>;
    pagination: { current_page: number; total: number; per_page: number; last_page: number };
  }>(`/medicines/search?${params}`);
  return res.data;
}

export async function adminListMedicines(q?: string, page = 1) {
  const params = new URLSearchParams({ page: String(page), per_page: '20' });
  if (q) params.set('q', q);
  const res = await apiRequest<{
    items: AdminMedicineItem[];
    total: number;
    page: number;
    per_page: number;
    stats: { generics: number; brands: number; interactions: number; drug_classes: number };
  }>(`/admin/medicines?${params}`);
  return res.data;
}

export async function adminCreateMedicine(payload: Record<string, string>) {
  await apiRequest('/admin/medicines', { method: 'POST', body: JSON.stringify(payload) });
}

export async function adminUpdateMedicine(id: number, payload: Record<string, string>) {
  await apiRequest(`/admin/medicines/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export async function adminDeleteMedicine(id: number) {
  await apiRequest(`/admin/medicines/${id}`, { method: 'DELETE' });
}

export async function getCatalogStats() {
  return getMedicineStats();
}

export async function getMedicinesByClass(drugClass: string) {
  return getByDrugClass(drugClass);
}

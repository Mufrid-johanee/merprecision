/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type PharmacyOrder = {
  id: number;
  medicine_name: string;
  generic_name?: string;
  strength?: string;
  form?: string;
  quantity: number;
  is_emergency: boolean;
  status: string;
  estimated_price_bdt?: number;
  notes?: string;
  created_at?: string;
};

export async function fetchOrders(): Promise<PharmacyOrder[]> {
  const res = await apiRequest<PharmacyOrder[]>('/pharmacy/orders');
  return res.data;
}

export async function createOrder(payload: {
  medicine_name: string;
  generic_name?: string;
  strength?: string;
  form?: string;
  quantity?: number;
  notes?: string;
  is_emergency?: boolean;
  doctor_id?: number;
  estimated_price_bdt?: number;
}): Promise<PharmacyOrder> {
  const res = await apiRequest<PharmacyOrder>('/pharmacy/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function approveEmergencyOrder(id: number): Promise<void> {
  await apiRequest(`/pharmacy/orders/${id}/approve-emergency`, { method: 'POST' });
}

export async function rejectOrder(id: number, reason?: string): Promise<void> {
  await apiRequest(`/pharmacy/orders/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

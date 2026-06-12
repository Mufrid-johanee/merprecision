/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type OrderItem = {
  id: number;
  medicine_brand_id?: number;
  medicine_name: string;
  generic_name?: string;
  strength?: string;
  form?: string;
  quantity: number;
  unit_price_bdt: number;
  line_total_bdt: number;
};

export type Order = {
  id: number;
  patient_id: number;
  patient_name?: string;
  doctor_id?: number;
  doctor_name?: string;
  prescription_id?: number;
  subtotal_amount: number;
  discount_percent: number;
  discount_reason?: string;
  total_amount: number;
  status: string;
  rejection_reason?: string;
  placed_by: string;
  notes?: string;
  approved_at?: string;
  created_at?: string;
  items: OrderItem[];
};

export async function fetchOrders(status?: string): Promise<Order[]> {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiRequest<Order[]>(`/orders${q}`);
  return res.data;
}

export async function fetchOrder(id: number): Promise<Order> {
  const res = await apiRequest<Order>(`/orders/${id}`);
  return res.data;
}

export async function placeOrder(payload?: {
  patient_id?: number;
  prescription_id?: number;
  discount_percent?: number;
  discount_reason?: string;
  notes?: string;
}): Promise<Order> {
  const res = await apiRequest<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload ?? {}),
  });
  return res.data;
}

export async function applyPrescriptionToOrder(
  orderId: number,
  prescriptionId: number,
  discountPercent = 0
): Promise<Order> {
  const res = await apiRequest<Order>(`/orders/${orderId}/apply-prescription`, {
    method: 'POST',
    body: JSON.stringify({ prescription_id: prescriptionId, discount_percent: discountPercent }),
  });
  return res.data;
}

export async function confirmDoctorOrder(orderId: number): Promise<Order> {
  const res = await apiRequest<Order>(`/orders/${orderId}/confirm`, { method: 'POST' });
  return res.data;
}

export async function adminFetchOrders(status?: string): Promise<Order[]> {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await apiRequest<Order[]>(`/admin/orders${q}`);
  return res.data;
}

export async function adminApproveOrder(id: number): Promise<Order> {
  const res = await apiRequest<Order>(`/admin/orders/${id}/approve`, { method: 'PATCH' });
  return res.data;
}

export async function adminRejectOrder(id: number, reason?: string): Promise<Order> {
  const res = await apiRequest<Order>(`/admin/orders/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
  return res.data;
}

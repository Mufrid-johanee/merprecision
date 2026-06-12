/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type AdminDashboardStats = {
  total_doctors: number;
  pending_doctors: number;
  total_patients: number;
  total_users: number;
  today_appointments: number;
  pending_orders: number;
  medicine_generics: number;
  medicine_brands: number;
  monthly_revenue_bdt: number;
};

export type AdminReports = {
  from: string;
  to: string;
  totals: {
    consultations: number;
    new_patients: number;
    revenue_bdt: number;
  };
  appointments: Array<{ day: string; count: number }>;
  registrations: Array<{ day: string; role: string; count: number }>;
  revenue: Array<{ day: string; total: number }>;
};

export async function fetchDashboardStats(): Promise<AdminDashboardStats> {
  const res = await apiRequest<AdminDashboardStats>('/admin/dashboard/stats');
  return res.data;
}

export async function fetchReports(from?: string, to?: string): Promise<AdminReports> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const qs = params.toString();
  const res = await apiRequest<AdminReports>(`/admin/reports${qs ? `?${qs}` : ''}`);
  return res.data;
}

export async function fetchPendingDoctors() {
  const res = await apiRequest<unknown[]>('/admin/doctors/pending');
  return res.data as Array<Record<string, unknown>>;
}

export async function fetchAllDoctors(status?: string) {
  const qs = status ? `?status=${status}` : '';
  const res = await apiRequest<unknown[]>(`/admin/doctors${qs}`);
  return res.data as Array<Record<string, unknown>>;
}

export async function approveDoctor(id: number) {
  await apiRequest(`/admin/doctors/${id}/approve`, { method: 'POST' });
}

export async function rejectDoctor(id: number, reason: string) {
  await apiRequest(`/admin/doctors/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

export async function deleteDoctor(id: number) {
  await apiRequest(`/admin/doctors/${id}`, { method: 'DELETE' });
}

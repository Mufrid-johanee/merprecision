/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';
import { mapApiDoctor } from '../lib/mappers';
import type { Doctor } from '../types';

type ApiDoctor = Parameters<typeof mapApiDoctor>[0];

export async function fetchDoctors(filters?: {
  specialty?: string;
  fee_max?: number;
  is_online?: boolean;
}): Promise<Doctor[]> {
  const params = new URLSearchParams();
  if (filters?.specialty) params.set('specialty', filters.specialty);
  if (filters?.fee_max) params.set('fee_max', String(filters.fee_max));
  if (filters?.is_online !== undefined) params.set('is_online', String(filters.is_online));

  const qs = params.toString();
  const res = await apiRequest<ApiDoctor[]>(`/doctors${qs ? `?${qs}` : ''}`);
  return (res.data ?? []).map((d, i) => mapApiDoctor(d, i));
}

export type TimeSlot = {
  start_time: string;
  end_time: string;
  formatted?: string;
};

export async function fetchAvailableSlots(
  doctorId: string,
  date: string
): Promise<TimeSlot[]> {
  const res = await apiRequest<TimeSlot[]>(`/doctors/${doctorId}/slots?date=${date}`);
  return res.data ?? [];
}

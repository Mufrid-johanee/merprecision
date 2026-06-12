/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';
import { mapApiAppointment } from '../lib/mappers';
import type { Appointment } from '../types';

export type UpcomingAppointment = {
  id: number;
  doctor_id: number;
  doctor_name: string;
  doctor_specialty: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
  reason?: string;
  symptoms?: string;
  has_review: boolean;
};

export async function bookAppointment(payload: {
  doctor_id: number;
  date: string;
  start_time: string;
  end_time: string;
  payment_gateway?: 'bkash' | 'nagad';
  reason?: string;
  symptoms?: string;
}): Promise<Appointment> {
  const res = await apiRequest<Record<string, unknown>>('/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return mapApiAppointment(res.data as Parameters<typeof mapApiAppointment>[0]);
}

export async function cancelAppointment(id: string): Promise<void> {
  await apiRequest(`/appointments/${id}/cancel`, { method: 'POST' });
}

export async function fetchUpcomingAppointments(): Promise<UpcomingAppointment[]> {
  const res = await apiRequest<UpcomingAppointment[]>('/appointments/upcoming');
  return res.data ?? [];
}

export async function fetchPatientAppointments(): Promise<UpcomingAppointment[]> {
  const res = await apiRequest<UpcomingAppointment[]>('/appointments');
  return res.data ?? [];
}

export async function completeAppointment(
  appointmentId: number,
  consultationNotes?: string
): Promise<void> {
  await apiRequest(`/appointments/${appointmentId}/complete`, {
    method: 'POST',
    body: JSON.stringify({ consultation_notes: consultationNotes ?? '' }),
  });
}

export async function submitAppointmentReview(
  appointmentId: number,
  rating: number,
  comment?: string
): Promise<void> {
  await apiRequest(`/appointments/${appointmentId}/review`, {
    method: 'POST',
    body: JSON.stringify({ rating, comment: comment ?? '' }),
  });
}

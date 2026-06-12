/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest, apiRequestFormData } from '../lib/api';

export type DoctorProfile = {
  id: number;
  name: string;
  dob?: string;
  gender?: string;
  bmdc_number?: string;
  degree?: string;
  medical_college?: string;
  passing_year?: number;
  years_of_experience?: number;
  specialty?: string;
  consultation_types?: string[];
  languages?: string[];
  available_days?: string[];
  schedule_start_time?: string;
  schedule_end_time?: string;
  consultation_fee?: number;
  status: string;
  is_online: boolean;
};

export async function fetchDoctorProfile(): Promise<{
  profile: DoctorProfile | null;
  has_profile: boolean;
  status: string | null;
}> {
  const res = await apiRequest<{ profile: DoctorProfile | null; has_profile: boolean; status: string | null }>('/doctors/profile');
  return res.data;
}

export async function saveDoctorProfile(formData: FormData): Promise<DoctorProfile> {
  const res = await apiRequestFormData<{ profile: DoctorProfile }>('/doctors/profile', formData);
  return res.data.profile;
}

export async function toggleDoctorOnline(): Promise<{ is_online: boolean }> {
  const res = await apiRequest<{ is_online: boolean }>('/doctors/toggle-online', { method: 'PATCH' });
  return res.data;
}

export type DoctorEarnings = {
  today_patients: number;
  completed_consultations: number;
  average_rating: number;
  total_earnings: number;
  total_completed: number;
  pending_fee: number;
  consultation_fee: number;
};

export async function fetchDoctorEarnings(): Promise<DoctorEarnings> {
  const res = await apiRequest<DoctorEarnings>('/doctors/earnings');
  return res.data;
}

export async function updateConsultationFee(fee: number): Promise<{ consultation_fee: number }> {
  const res = await apiRequest<{ consultation_fee: number }>('/doctors/consultation-fee', {
    method: 'PATCH',
    body: JSON.stringify({ consultation_fee: fee }),
  });
  return res.data;
}

export type QueueEntry = {
  id: number;
  appointment_id: number;
  patient_id: number;
  patient_name: string;
  date: string;
  start_time: string;
  status: string;
  reason: string;
};

export async function fetchDoctorQueue(): Promise<QueueEntry[]> {
  const res = await apiRequest<QueueEntry[]>('/doctor/queue');
  return res.data ?? [];
}

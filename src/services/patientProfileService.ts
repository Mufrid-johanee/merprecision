/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type PatientProfile = {
  id: number;
  user_id: number;
  firebase_uid?: string;
  name: string;
  dob: string;
  gender: string;
  blood_group?: string;
  division: string;
  district: string;
  upazila: string;
  village: string;
  profile_completed: boolean;
};

export async function fetchPatientProfile(): Promise<{
  profile: PatientProfile | null;
  profile_completed: boolean;
}> {
  const res = await apiRequest<{ profile: PatientProfile | null; profile_completed: boolean }>('/patients/profile');
  return res.data;
}

export async function savePatientProfile(payload: Omit<PatientProfile, 'id' | 'user_id' | 'firebase_uid' | 'profile_completed'>): Promise<PatientProfile> {
  const res = await apiRequest<{ profile: PatientProfile }>('/patients/profile', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data.profile;
}

export type VaultPrescription = {
  id: number;
  doctor_name: string;
  specialty: string;
  date: string;
  diagnosis: string;
  symptoms?: string;
  advice?: string;
  medicine_count: number;
  medicines: Array<{
    brand_name?: string;
    generic_name?: string;
    dosage?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
  }>;
};

export async function fetchPatientPrescriptions(search?: string): Promise<VaultPrescription[]> {
  const q = search ? `?search=${encodeURIComponent(search)}` : '';
  const res = await apiRequest<VaultPrescription[]>(`/patients/prescriptions${q}`);
  return res.data;
}

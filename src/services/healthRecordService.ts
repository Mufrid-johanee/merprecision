/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';
import type { HealthRecord, HealthRecordType, VitalsLog } from '../types';

export type GroupedHealthRecords = Partial<Record<HealthRecordType, HealthRecord[]>>;

export async function fetchHealthRecords(): Promise<GroupedHealthRecords> {
  const res = await apiRequest<GroupedHealthRecords>('/patient/health-records');
  return res.data ?? {};
}

export async function createHealthRecord(payload: {
  record_type: HealthRecordType;
  title: string;
  description?: string;
  recorded_date?: string;
}): Promise<HealthRecord> {
  const res = await apiRequest<HealthRecord>('/patient/health-records', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteHealthRecord(id: number): Promise<void> {
  await apiRequest(`/patient/health-records/${id}`, { method: 'DELETE' });
}

export async function logVitals(payload: {
  heart_rate?: number;
  blood_pressure?: string;
  glucose_level?: number;
  weight_kg?: number;
  height_cm?: number;
  notes?: string;
}): Promise<VitalsLog> {
  const res = await apiRequest<VitalsLog>('/patient/vitals', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function fetchVitalsHistory(): Promise<VitalsLog[]> {
  const res = await apiRequest<VitalsLog[]>('/patient/vitals/history');
  return res.data ?? [];
}

export async function fetchPatientHealthRecordsForDoctor(patientId: string): Promise<GroupedHealthRecords> {
  const res = await apiRequest<GroupedHealthRecords>(`/doctor/patients/${patientId}/health-records`);
  return res.data ?? {};
}

export async function fetchPatientVitalsForDoctor(patientId: string): Promise<VitalsLog[]> {
  const res = await apiRequest<VitalsLog[]>(`/doctor/patients/${patientId}/vitals`);
  return res.data ?? [];
}

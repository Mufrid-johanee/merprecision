/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';
import { mapApiAppointment } from '../lib/mappers';
import type { Appointment } from '../types';
import type { PatientProfile } from './patientProfileService';

export async function fetchPatientDashboard(): Promise<{
  patient: PatientProfile | null;
  recent_appointments: Appointment[];
  total_medical_records: number;
}> {
  const res = await apiRequest<{
    patient: PatientProfile | null;
    recent_appointments: Parameters<typeof mapApiAppointment>[0][];
    total_medical_records: number;
  }>('/patient/dashboard');

  return {
    patient: res.data.patient ?? null,
    recent_appointments: (res.data.recent_appointments ?? []).map(mapApiAppointment),
    total_medical_records: res.data.total_medical_records ?? 0,
  };
}

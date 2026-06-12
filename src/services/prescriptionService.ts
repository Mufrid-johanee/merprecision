/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export async function createPrescription(payload: {
  appointment_id: number;
  symptoms: string;
  diagnosis: string;
  advice?: string;
  next_followup?: string;
  medicines?: Array<{
    medicine_brand_id: number;
    dosage: string;
    duration: string;
    instructions?: string;
    frequency?: string;
  }>;
  interaction_overrides?: unknown[];
}): Promise<{ id: number }> {
  const res = await apiRequest<{ id: number }>('/prescriptions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

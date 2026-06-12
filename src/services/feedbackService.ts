/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type DoctorReviewItem = {
  id: number;
  rating: number;
  comment?: string;
  patient_name: string;
  created_at: string;
};

export async function fetchDoctorReviews(doctorId: string): Promise<DoctorReviewItem[]> {
  const res = await apiRequest<DoctorReviewItem[]>(`/doctors/${doctorId}/reviews`);
  return res.data ?? [];
}

export async function submitPlatformFeedback(payload: {
  name?: string;
  email?: string;
  rating: number;
  category?: 'general' | 'bug' | 'feature' | 'experience';
  comment: string;
}): Promise<void> {
  await apiRequest('/feedback/platform', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

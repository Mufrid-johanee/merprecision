/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { apiRequest } from '../lib/api';

export type DrugInteractionHit = {
  drug_a: string;
  drug_b: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  effect_description: string;
};

export async function checkDrugInteraction(
  drugA: string,
  existingDrugs: string[]
): Promise<DrugInteractionHit[]> {
  const params = new URLSearchParams({ drug_a: drugA });
  existingDrugs.forEach((d, i) => params.append(`existing[${i}]`, d));

  try {
    const res = await apiRequest<{ interactions: DrugInteractionHit[] }>(
      `/drug-interactions/check?${params}`
    );
    return res.data.interactions ?? [];
  } catch {
    return [];
  }
}

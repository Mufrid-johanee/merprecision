/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DimsSeverity = 'minor' | 'moderate' | 'major';

export interface DimsGeneric {
  id: number;
  generic_name: string;
  drug_class: string;
  indications?: string;
  contraindications?: string;
  dosage_adult?: string;
  dosage_pediatric?: string;
  side_effects?: string;
  precautions?: string;
  storage?: string;
  pregnancy_category?: string;
  lactation_safe?: boolean;
  atc_code?: string;
  brands?: DimsBrand[];
  interactions?: DimsInteractionRef[];
}

export interface DimsBrand {
  id: number;
  brand_name: string;
  dosage_form: string;
  strength: string;
  manufacturer: string;
  pack_size?: string;
  price_bdt?: number;
  is_otc?: boolean;
  is_available?: boolean;
  medicine?: DimsGeneric;
}

export interface DimsInteraction {
  severity: DimsSeverity;
  conflict: string;
  brands?: string[];
  description: string;
  recommendation?: string;
}

export interface DimsInteractionRef {
  severity: DimsSeverity;
  with_generic?: string;
  description: string;
}

export interface PrescriptionLineItem {
  medicine_brand_id: number;
  brand_name: string;
  generic_name: string;
  strength: string;
  dosage: string;
  duration: string;
  instructions: string;
  frequency?: string;
}

export interface PrescriptionValidation {
  safe: boolean;
  can_prescribe: boolean;
  interactions: DimsInteraction[];
  summary: {
    major_count: number;
    moderate_count: number;
    minor_count: number;
  };
}

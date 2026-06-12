/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type DoctorSpecialty = 'Cardiology' | 'Neurology' | 'Primary Care' | 'Psychiatry' | 'Orthopedics' | 'Dermatology';

export interface DoctorReview {
  patientName: string;
  rating: number;
  date: string;
  comment: string;
  initials: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: DoctorSpecialty;
  experience: number;
  rating: number;
  reviewsCount: number;
  avatar: string;
  availability: string;
  cost: number;
  consultation_fee: number;
  bio: string;
  location: string;
  reviews: DoctorReview[];
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: DoctorSpecialty;
  doctorAvatar: string;
  timeSlot: string;
  date: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  reason: string;
  symptoms: string;
  dailyRoomUrl?: string | null;
}

export interface VitalLog {
  heartRate: number;
  glucose: number;
  bloodPressure: string;
  sleep: number;
}

export interface VitalHistoryItem {
  time: string;
  heartRate: number;
  glucose: number;
  sleep: number;
}

export interface Prescription {
  id: string;
  medicineName: string;
  dosage: string;
  refillsLeft: number;
  expiryDate: string;
  status: 'active' | 'refill_required';
}

export interface MedicalReport {
  id: string;
  name: string;
  date: string;
  doctorName: string;
  type: 'physical' | 'lab' | 'radiology' | 'immunization';
}

export interface WaitingQueuePatient {
  id: string;
  name: string;
  avatar: string;
  waitingTime: string;
  reason: string;
  tags: string[];
  clinicalNotes?: string;
  appointmentId: string;
}

export interface UrgentMessage {
  id: string;
  type: 'lab' | 'refill';
  title: string;
  content: string;
  time: string;
}

export type HealthRecordType =
  | 'allergy'
  | 'chronic_condition'
  | 'past_surgery'
  | 'current_medication'
  | 'vaccination'
  | 'lab_result';

export interface HealthRecord {
  id: number;
  record_type: HealthRecordType;
  title: string;
  description?: string;
  recorded_date?: string;
  created_at?: string;
}

export interface VitalsLog {
  id: number;
  heart_rate?: number;
  blood_pressure?: string;
  glucose_level?: number;
  weight_kg?: number;
  height_cm?: number;
  notes?: string;
  logged_at?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

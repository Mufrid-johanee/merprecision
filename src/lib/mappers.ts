/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Appointment, Doctor, DoctorSpecialty, Prescription } from '../types';

const AVATARS = [
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&h=150&fit=crop',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop',
  'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=150&h=150&fit=crop',
];

type ApiDoctor = {
  id: number;
  name: string;
  consultation_fee: string | number;
  is_online: boolean;
  status?: string;
  years_of_experience?: number;
  average_rating?: number | string;
  reviews_count?: number;
  specializations?: { specialty: string }[];
};

type ApiAppointment = {
  id: number;
  doctor_id: number;
  date: string;
  start_time: string;
  end_time?: string;
  status: string;
  reason?: string;
  symptoms?: string;
  daily_room_url?: string | null;
  doctor?: { name: string; specializations?: { specialty: string }[] };
};

const specialtyMap: Record<string, DoctorSpecialty> = {
  Cardiology: 'Cardiology',
  Neurology: 'Neurology',
  'Primary Care': 'Primary Care',
  Psychiatry: 'Psychiatry',
  Orthopedics: 'Orthopedics',
  Dermatology: 'Dermatology',
};

export function mapApiDoctor(d: ApiDoctor, index = 0): Doctor {
  const specialty =
    specialtyMap[d.specializations?.[0]?.specialty ?? ''] ?? 'Primary Care';

  return {
    id: String(d.id),
    name: d.name,
    specialty,
    experience: Number(d.years_of_experience ?? 0),
    rating: Number(d.average_rating ?? 0),
    reviewsCount: Number(d.reviews_count ?? 0),
    avatar: AVATARS[index % AVATARS.length],
    availability: d.is_online ? 'Available now' : 'Offline',
    cost: Number(d.consultation_fee),
    consultation_fee: Number(d.consultation_fee),
    bio: `${d.name} — ${specialty} specialist available for telemedicine consultations.`,
    location: 'Bangladesh',
    reviews: [],
  };
}

export function mapApiAppointment(a: ApiAppointment): Appointment {
  const specialty =
    specialtyMap[a.doctor?.specializations?.[0]?.specialty ?? ''] ?? 'Primary Care';

  const statusMap: Record<string, Appointment['status']> = {
    pending: 'upcoming',
    confirmed: 'upcoming',
    in_progress: 'upcoming',
    completed: 'completed',
    cancelled: 'cancelled',
  };

  return {
    id: String(a.id),
    doctorId: String(a.doctor_id),
    doctorName: a.doctor?.name ?? 'Doctor',
    doctorSpecialty: specialty,
    doctorAvatar: AVATARS[0],
    timeSlot: a.start_time?.slice(0, 5) ?? '',
    date: typeof a.date === 'string' ? a.date.slice(0, 10) : String(a.date),
    status: statusMap[a.status] ?? 'upcoming',
    reason: a.reason ?? 'Telemedicine consultation',
    symptoms: a.symptoms ?? '',
    dailyRoomUrl: a.daily_room_url ?? null,
  };
}

export function mapApiPrescription(p: {
  id: number;
  date?: string;
  medicines?: { brand_name?: string; dosage?: string; duration?: string }[];
}): Prescription {
  const med = p.medicines?.[0];
  return {
    id: String(p.id),
    medicineName: med?.brand_name ?? 'Prescribed medicine',
    dosage: [med?.dosage, med?.duration].filter(Boolean).join(' · ') || 'As directed',
    refillsLeft: 0,
    expiryDate: p.date ?? '—',
    status: 'active',
  };
}

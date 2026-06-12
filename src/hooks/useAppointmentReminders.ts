/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { fetchUpcomingAppointments, type UpcomingAppointment } from '../services/appointmentService';

const REMINDER_MINUTES = 15;
const STORAGE_KEY = 'medprecision_reminder_sent';
const POLL_MS = 60_000;

function getSentIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function markSent(id: number) {
  const ids = getSentIds();
  ids.add(String(id));
  const trimmed = [...ids].slice(-100);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

function appointmentDateTime(appt: UpcomingAppointment): Date {
  const datePart = appt.date.slice(0, 10);
  const timePart = appt.start_time.slice(0, 8);
  return new Date(`${datePart}T${timePart}`);
}

function checkAndNotify(appointments: UpcomingAppointment[]) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;

  const sent = getSentIds();
  const now = Date.now();

  for (const appt of appointments) {
    if (sent.has(String(appt.id))) continue;

    const start = appointmentDateTime(appt).getTime();
    const diffMin = (start - now) / 60_000;

    if (diffMin <= REMINDER_MINUTES && diffMin > 0) {
      new Notification('MedPrecision — Appointment Reminder', {
        body: `Your consultation with Dr. ${appt.doctor_name} starts in ${Math.round(diffMin)} minutes (${appt.date} at ${appt.start_time.slice(0, 5)}).`,
        icon: '/favicon.ico',
        tag: `appt-${appt.id}`,
      });
      markSent(appt.id);
    }
  }
}

export function useAppointmentReminders(enabled: boolean) {
  const asked = useRef(false);

  useEffect(() => {
    if (!enabled || !('Notification' in window)) return;

    if (!asked.current && Notification.permission === 'default') {
      asked.current = true;
      Notification.requestPermission().catch(() => {});
    }

    const poll = async () => {
      try {
        const upcoming = await fetchUpcomingAppointments();
        checkAndNotify(upcoming);
      } catch {
        /* not logged in or API down */
      }
    };

    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => clearInterval(interval);
  }, [enabled]);
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  return Notification.requestPermission();
}

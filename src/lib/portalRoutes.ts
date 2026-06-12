/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Portal = 'patient' | 'doctor' | 'admin';

export type PatientTab = 'landing' | 'search' | 'dashboard' | 'booking' | 'medicines' | 'orders';

const PATIENT_TAB_PATHS: Record<PatientTab, string> = {
  landing: '/',
  search: '/patient/search',
  dashboard: '/patient/dashboard',
  booking: '/patient/booking',
  medicines: '/patient/medicines',
  orders: '/patient/orders',
};

export function buildPortalUrl(portal: Portal, sub?: string): string {
  const base = `${window.location.origin}`;
  if (portal === 'patient') {
    const tab = (sub as PatientTab) ?? 'dashboard';
    return `${base}${PATIENT_TAB_PATHS[tab] ?? '/patient/dashboard'}`;
  }
  if (portal === 'doctor') return `${base}/doctor`;
  return `${base}/admin`;
}

export const PORTAL_URLS = {
  patient: () => buildPortalUrl('patient', 'dashboard'),
  patientSearch: () => buildPortalUrl('patient', 'search'),
  patientDashboard: () => buildPortalUrl('patient', 'dashboard'),
  doctor: () => buildPortalUrl('doctor'),
  admin: () => buildPortalUrl('admin'),
};

export function portalRequiresAuth(portal: Portal, sub?: string): boolean {
  if (portal === 'doctor' || portal === 'admin') return true;
  if (portal === 'patient' && (sub === 'dashboard' || sub === 'orders' || sub === 'booking')) return true;
  return false;
}

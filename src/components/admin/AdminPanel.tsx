/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AdminMedicinePanel } from './AdminMedicinePanel';
import { AdminDoctorPanel } from './AdminDoctorPanel';
import { AdminOrdersPanel } from './AdminOrdersPanel';
import { AdminReportsPanel } from './AdminReportsPanel';
import * as adminService from '../../services/adminService';
import type { AdminDashboardStats } from '../../services/adminService';
import { Users, Stethoscope, Pill, Calendar, DollarSign, AlertCircle } from 'lucide-react';

type Props = { onToast: (msg: string, type?: 'success' | 'info' | 'error') => void };

const StatCard: React.FC<{
  label: string;
  value: string | number;
  icon: React.ReactNode;
  badge?: number;
  accent?: string;
}> = ({ label, value, icon, badge, accent = 'bg-white' }) => (
  <div className={`${accent} border rounded-2xl p-4 shadow-sm`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className="relative text-[#003d9b]">{icon}</div>
    </div>
    {badge !== undefined && badge > 0 && (
      <span className="inline-flex mt-2 text-xs font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
        {badge} pending
      </span>
    )}
  </div>
);

export const AdminPanel: React.FC<Props> = ({ onToast }) => {
  const { authUser } = useApp();
  const [tab, setTab] = useState<'dashboard' | 'doctors' | 'medicines' | 'orders' | 'reports'>('dashboard');
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const adminLabel = authUser?.google_name ?? authUser?.name ?? authUser?.email ?? 'Administrator';

  useEffect(() => {
    adminService
      .fetchDashboardStats()
      .then(setStats)
      .catch((e) => onToast(e instanceof Error ? e.message : 'Stats load failed', 'error'))
      .finally(() => setLoadingStats(false));
  }, [onToast]);

  const tabs = [
    { id: 'dashboard' as const, label: 'Dashboard' },
    { id: 'doctors' as const, label: 'Doctors' },
    { id: 'medicines' as const, label: 'Medicines' },
    { id: 'orders' as const, label: 'Orders' },
    { id: 'reports' as const, label: 'Reports' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#003d9b] mb-1">Admin Panel</h1>
      <p className="text-sm text-gray-500 mb-6">Logged in as: {adminLabel}</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${
              tab === t.id ? 'bg-[#003d9b] text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div>
          {loadingStats ? (
            <p className="text-gray-500">Loading dashboard…</p>
          ) : stats ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              <StatCard
                label="Total doctors"
                value={stats.total_doctors}
                icon={<Stethoscope className="w-6 h-6" />}
                badge={stats.pending_doctors}
              />
              <StatCard label="Total patients" value={stats.total_patients} icon={<Users className="w-6 h-6" />} />
              <StatCard
                label="Today's consultations"
                value={stats.today_appointments}
                icon={<Calendar className="w-6 h-6" />}
              />
              <StatCard
                label="Medicine database"
                value={`${stats.medicine_generics.toLocaleString()} / ${stats.medicine_brands.toLocaleString()}`}
                icon={<Pill className="w-6 h-6" />}
              />
              <StatCard
                label="Monthly revenue"
                value={`BDT ${stats.monthly_revenue_bdt.toLocaleString()}`}
                icon={<DollarSign className="w-6 h-6" />}
              />
              <StatCard
                label="Pending orders"
                value={stats.pending_orders}
                icon={<AlertCircle className="w-6 h-6" />}
                accent="bg-amber-50 border-amber-200"
              />
            </div>
          ) : null}
        </div>
      )}

      {tab === 'doctors' && <AdminDoctorPanel onToast={onToast} />}
      {tab === 'medicines' && <AdminMedicinePanel onToast={onToast} />}
      {tab === 'orders' && <AdminOrdersPanel onToast={onToast} />}
      {tab === 'reports' && <AdminReportsPanel onToast={onToast} />}
    </div>
  );
};

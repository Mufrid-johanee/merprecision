/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import * as adminService from '../../services/adminService';
import { Download } from 'lucide-react';

type Props = { onToast: (msg: string, type?: 'success' | 'info' | 'error') => void };

export const AdminReportsPanel: React.FC<Props> = ({ onToast }) => {
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Awaited<ReturnType<typeof adminService.fetchReports>> | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setData(await adminService.fetchReports(from, to));
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to load reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Consultations', String(data.totals.consultations)],
      ['New Patients', String(data.totals.new_patients)],
      ['Revenue BDT', String(data.totals.revenue_bdt)],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medprecision-report-${from}-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('CSV downloaded', 'success');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-[#003d9b]">Reports & Statistics</h2>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-xs font-semibold text-gray-600 block mb-1">From</label>
          <input type="date" className="border rounded-lg px-3 py-2 text-sm" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-600 block mb-1">To</label>
          <input type="date" className="border rounded-lg px-3 py-2 text-sm" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button type="button" onClick={load} disabled={loading} className="px-4 py-2 bg-[#003d9b] text-white rounded-lg text-sm font-semibold disabled:opacity-60">
          {loading ? 'Loading…' : 'View'}
        </button>
        <button type="button" onClick={exportCsv} disabled={!data} className="flex items-center gap-1 px-4 py-2 border rounded-lg text-sm font-semibold">
          <Download className="w-4 h-4" /> CSV Export
        </button>
      </div>

      {data && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border rounded-xl p-4">
            <p className="text-xs text-gray-500">Total consultations</p>
            <p className="text-2xl font-bold">{data.totals.consultations}</p>
          </div>
          <div className="bg-white border rounded-xl p-4">
            <p className="text-xs text-gray-500">New patients</p>
            <p className="text-2xl font-bold">{data.totals.new_patients}</p>
          </div>
          <div className="bg-white border rounded-xl p-4">
            <p className="text-xs text-gray-500">Total revenue (BDT)</p>
            <p className="text-2xl font-bold">{data.totals.revenue_bdt.toLocaleString()}</p>
          </div>
        </div>
      )}
    </div>
  );
};

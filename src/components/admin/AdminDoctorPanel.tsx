/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import * as adminService from '../../services/adminService';
import { Check, X, FileText } from 'lucide-react';

type DoctorRow = {
  id: number;
  name: string;
  bmdc_number: string;
  status: string;
  consultation_fee: number;
  degree?: string;
  bmdc_certificate_path?: string;
  user?: { email?: string; name?: string; google_avatar?: string };
  specializations?: { specialty: string }[];
  approved_at?: string;
  approved_by?: string;
};

const REJECT_REASONS = [
  'BMDC verification failed',
  'Incomplete documents',
  'Other',
];

const OTHER_REASON = 'Other';

type Props = { onToast: (msg: string, type?: 'success' | 'info' | 'error') => void };

export const AdminDoctorPanel: React.FC<Props> = ({ onToast }) => {
  const [doctors, setDoctors] = useState<DoctorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [docModal, setDocModal] = useState<string | null>(null);
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState(REJECT_REASONS[0]);
  const [customReason, setCustomReason] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const all = await adminService.fetchAllDoctors();
      const list = all as unknown as DoctorRow[];
      setDoctors(
        list.filter((d) => {
          if (filter === 'pending') return d.status === 'pending';
          if (filter === 'approved') return d.status === 'approved';
          return d.status === 'rejected';
        })
      );
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to load doctors', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const approve = async (id: number) => {
    try {
      await adminService.approveDoctor(id);
      onToast('Doctor approved', 'success');
      load();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Approval failed', 'error');
    }
  };

  const reject = async (id: number) => {
    const reason = rejectReason === OTHER_REASON ? customReason : rejectReason;
    if (!reason.trim()) {
      onToast('Please enter a rejection reason', 'error');
      return;
    }
    try {
      await adminService.rejectDoctor(id, reason);
      onToast('Doctor rejected', 'info');
      setRejectId(null);
      load();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Rejection failed', 'error');
    }
  };

  const tabs = [
    { id: 'pending' as const, label: 'Pending' },
    { id: 'approved' as const, label: 'Approved' },
    { id: 'rejected' as const, label: 'Rejected' },
  ];

  if (loading) return <p className="text-gray-500">Loading…</p>;

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`text-sm px-4 py-2 rounded-lg font-semibold ${
              filter === t.id ? 'bg-[#003d9b] text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {doctors.length === 0 ? (
        <p className="text-gray-500">No doctors in this list.</p>
      ) : (
        <div className="space-y-4">
          {doctors.map((d) => (
            <div key={d.id} className="border rounded-xl p-4 bg-white shadow-sm">
              <div className="flex flex-wrap gap-4 items-start">
                {d.user?.google_avatar ? (
                  <img src={d.user.google_avatar} alt="" className="w-14 h-14 rounded-full border" />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-[#003d9b] font-bold">
                    {d.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-[200px]">
                  <p className="font-bold text-lg">{d.name}</p>
                  <p className="text-sm text-gray-600">BMDC: {d.bmdc_number} · {d.degree ?? 'MBBS'}</p>
                  <p className="text-sm text-gray-500">{d.user?.email}</p>
                  <p className="text-sm">
                    {d.specializations?.map((s) => s.specialty).join(', ')} · BDT {d.consultation_fee}
                  </p>
                  {d.status === 'approved' && d.approved_at && (
                    <p className="text-xs text-emerald-600 mt-1">
                      Approved: {new Date(d.approved_at).toLocaleDateString('en-GB')}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {d.bmdc_certificate_path && (
                    <button
                      type="button"
                      onClick={() => setDocModal(d.bmdc_certificate_path!)}
                      className="flex items-center gap-1 text-sm border rounded-lg px-3 py-1.5 hover:bg-gray-50"
                    >
                      <FileText className="w-4 h-4" /> Documents
                    </button>
                  )}
                  {d.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => approve(d.id)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white text-sm rounded-lg"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => { setRejectId(d.id); setRejectReason(REJECT_REASONS[0]); }}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {docModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setDocModal(null)}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-auto p-4" onClick={(e) => e.stopPropagation()}>
            <p className="font-bold mb-2">BMDC Certificate</p>
            {docModal.endsWith('.pdf') ? (
              <iframe src={docModal} className="w-full h-96 border rounded" title="BMDC certificate" />
            ) : (
              <img src={docModal} alt="BMDC certificate" className="max-w-full rounded" />
            )}
            <button type="button" onClick={() => setDocModal(null)} className="mt-3 text-sm text-[#003d9b] font-semibold">
              Close
            </button>
          </div>
        </div>
      )}

      {rejectId !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <p className="font-bold mb-3">Rejection reason</p>
            <select className="w-full border rounded-lg px-3 py-2 text-sm mb-3" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
              {REJECT_REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
            {rejectReason === OTHER_REASON && (
              <textarea
                className="w-full border rounded-lg px-3 py-2 text-sm mb-3"
                placeholder="Enter reason…"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
              />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={() => reject(rejectId)} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold">
                Confirm
              </button>
              <button type="button" onClick={() => setRejectId(null)} className="flex-1 py-2 border rounded-lg text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

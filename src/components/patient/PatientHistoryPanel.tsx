/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import * as healthRecordService from '../../services/healthRecordService';
import type { HealthRecord, HealthRecordType, VitalsLog } from '../../types';

const TYPE_LABELS: Record<HealthRecordType, string> = {
  allergy: 'Allergy',
  chronic_condition: 'Chronic',
  past_surgery: 'Surgery',
  current_medication: 'Medication',
  vaccination: 'Vaccine',
  lab_result: 'Lab',
};

type Props = { patientId: string };

export const PatientHistoryPanel: React.FC<Props> = ({ patientId }) => {
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<Partial<Record<HealthRecordType, HealthRecord[]>>>({});
  const [vitals, setVitals] = useState<VitalsLog[]>([]);

  useEffect(() => {
    if (!patientId) return;
    setLoading(true);
    Promise.all([
      healthRecordService.fetchPatientHealthRecordsForDoctor(patientId),
      healthRecordService.fetchPatientVitalsForDoctor(patientId),
    ])
      .then(([r, v]) => {
        setRecords(r);
        setVitals(v.slice(0, 5));
      })
      .catch(() => {
        setRecords({});
        setVitals([]);
      })
      .finally(() => setLoading(false));
  }, [patientId]);

  const allergies = records.allergy ?? [];

  return (
    <div className="pb-4 border-b border-gray-100 mb-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-xs font-black text-gray-400 uppercase tracking-widest mb-2"
      >
        Patient History
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <div className="space-y-3 max-h-48 overflow-y-auto text-xs">
          {loading && <p className="text-gray-400">Loading patient history...</p>}

          {!loading && allergies.length > 0 && (
            <div className="space-y-1">
              <p className="font-bold text-red-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Allergies
              </p>
              {allergies.map((a) => (
                <span key={a.id} className="inline-block mr-1 mb-1 bg-red-100 text-red-800 border border-red-200 px-2 py-0.5 rounded-full font-bold text-[10px]">
                  {a.title}
                </span>
              ))}
            </div>
          )}

          {!loading &&
            (Object.keys(records) as HealthRecordType[]).flatMap((type) =>
              type === 'allergy'
                ? []
                : (records[type] ?? []).map((r) => (
                    <div key={r.id} className="bg-gray-50 border rounded-lg p-2">
                      <span className="text-[9px] font-bold text-[#003d9b] uppercase">{TYPE_LABELS[type]}</span>
                      <p className="font-semibold text-gray-900">{r.title}</p>
                      {r.description && <p className="text-gray-600 line-clamp-2">{r.description}</p>}
                    </div>
                  ))
            )}

          {!loading && vitals.length > 0 && (
            <div>
              <p className="font-bold text-gray-700 mb-1">Recent Vitals</p>
              {vitals.map((v) => (
                <p key={v.id} className="text-gray-600">
                  {v.logged_at?.slice(0, 10)} — HR {v.heart_rate ?? '—'}, BP {v.blood_pressure ?? '—'}, Glucose {v.glucose_level ?? '—'}
                </p>
              ))}
            </div>
          )}

          {!loading && Object.keys(records).length === 0 && vitals.length === 0 && (
            <p className="text-gray-400">No health records logged by patient yet.</p>
          )}
        </div>
      )}
    </div>
  );
};

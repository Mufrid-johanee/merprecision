/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Search, Printer, X, Pill, FileText, Stethoscope } from 'lucide-react';
import * as patientProfileService from '../../services/patientProfileService';
import type { VaultPrescription } from '../../services/patientProfileService';

export const PrescriptionHistory: React.FC = () => {
  const [list, setList] = useState<VaultPrescription[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<VaultPrescription | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async (q?: string) => {
    setLoading(true);
    try {
      setList(await patientProfileService.fetchPatientPrescriptions(q));
    } catch {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const printRx = (rx: VaultPrescription) => {
    const w = window.open('', '_blank');
    if (!w) return;
    const meds = rx.medicines
      .map(
        (m) =>
          `<li><strong>${m.brand_name ?? m.generic_name}</strong> — ${m.dosage}, ${m.frequency ?? ''} ${m.duration}. ${m.instructions ?? ''}</li>`
      )
      .join('');
    w.document.write(`<!DOCTYPE html><html><head><title>Prescription #${rx.id}</title></head><body style="font-family:sans-serif;padding:24px">
      <h1>MedPrecision Prescription</h1>
      <p><strong>Doctor:</strong> ${rx.doctor_name} (${rx.specialty})</p>
      <p><strong>Date:</strong> ${rx.date}</p>
      <p><strong>Diagnosis:</strong> ${rx.diagnosis ?? '—'}</p>
      <p><strong>Symptoms:</strong> ${rx.symptoms ?? '—'}</p>
      <p><strong>Doctor notes / Advice:</strong> ${rx.advice ?? '—'}</p>
      <h3>Medicines</h3><ul>${meds}</ul>
      <script>window.onload=function(){window.print()}</script>
    </body></html>`);
    w.document.close();
  };

  return (
    <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between gap-3 mb-6">
        <div>
          <h3 className="text-md font-extrabold text-gray-900 font-display flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#003d9b]" />
            Prescription History
          </h3>
          <p className="text-xs text-gray-500 mt-1">Previous medications and doctor notes from your consultations</p>
        </div>
        <div className="flex gap-2">
          <input
            className="border rounded-xl px-3 py-2 text-sm flex-1 min-w-[180px]"
            placeholder="Search doctor, diagnosis..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load(search)}
          />
          <button type="button" onClick={() => load(search)} className="px-3 py-2 bg-[#003d9b] text-white rounded-xl text-sm">
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500 text-center py-8">Loading prescription history...</p>
      ) : list.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">
          No prescriptions yet. After a consultation, your doctor&apos;s prescription and notes will appear here.
        </p>
      ) : (
        <div className="space-y-4">
          {list.map((rx) => (
            <article
              key={rx.id}
              className="border border-gray-150 rounded-2xl p-4 hover:border-[#003d9b]/30 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="p-2.5 bg-[#dfe8ff] text-[#003d9b] rounded-xl h-fit">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-gray-900">{rx.doctor_name}</p>
                    <p className="text-xs text-[#003d9b] font-semibold">{rx.specialty} · {rx.date}</p>
                    <p className="text-xs text-gray-600 mt-2">
                      <span className="font-semibold">Diagnosis:</span> {rx.diagnosis || '—'}
                    </p>
                    {rx.advice && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        <span className="font-semibold">Doctor notes:</span> {rx.advice}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {rx.medicines.slice(0, 3).map((m, i) => (
                        <span key={i} className="text-[10px] bg-gray-50 border px-2 py-0.5 rounded-full font-semibold text-gray-700 flex items-center gap-1">
                          <Pill className="w-3 h-3" />
                          {m.brand_name ?? m.generic_name}
                        </span>
                      ))}
                      {rx.medicine_count > 3 && (
                        <span className="text-[10px] text-gray-400">+{rx.medicine_count - 3} more</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(rx)}
                  className="text-xs font-bold text-[#003d9b] hover:underline self-start sm:self-center"
                >
                  View full record
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative">
            <button type="button" onClick={() => setSelected(null)} className="absolute top-4 right-4">
              <X className="w-5 h-5" />
            </button>
            <h4 className="font-bold text-lg text-[#003d9b] mb-1">{selected.doctor_name}</h4>
            <p className="text-sm text-gray-600 mb-4">{selected.specialty} · {selected.date}</p>
            <div className="space-y-3 text-sm border-b pb-4 mb-4">
              <p><strong>Diagnosis:</strong> {selected.diagnosis || '—'}</p>
              <p><strong>Reported symptoms:</strong> {selected.symptoms || '—'}</p>
              <p className="bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                <strong>Doctor notes / Advice:</strong>
                <br />
                {selected.advice || 'No additional notes recorded.'}
              </p>
            </div>
            <h5 className="font-bold text-xs uppercase text-gray-400 mb-2">Prescribed medicines</h5>
            <ul className="space-y-2 text-sm">
              {selected.medicines.map((m, i) => (
                <li key={i} className="border rounded-xl p-3">
                  <strong>{m.brand_name ?? m.generic_name}</strong>
                  <br />
                  {m.dosage} · {m.frequency} · {m.duration}
                  {m.instructions && (
                    <>
                      <br />
                      <span className="text-gray-500">{m.instructions}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => printRx(selected)}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-[#003d9b] text-white rounded-lg text-sm font-semibold"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

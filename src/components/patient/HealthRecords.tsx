/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, Trash2, Activity } from 'lucide-react';
import * as healthRecordService from '../../services/healthRecordService';
import type { HealthRecordType, VitalsLog } from '../../types';

const TYPE_META: Record<
  HealthRecordType,
  { label: string; badge: string }
> = {
  allergy: { label: 'Allergies', badge: 'bg-red-100 text-red-800 border-red-200' },
  chronic_condition: { label: 'Chronic Conditions', badge: 'bg-orange-100 text-orange-800 border-orange-200' },
  past_surgery: { label: 'Past Surgeries', badge: 'bg-purple-100 text-purple-800 border-purple-200' },
  current_medication: { label: 'Current Medications', badge: 'bg-blue-100 text-blue-800 border-blue-200' },
  vaccination: { label: 'Vaccinations', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  lab_result: { label: 'Lab Results', badge: 'bg-gray-100 text-gray-800 border-gray-200' },
};

type Props = { onToast: (msg: string, type?: 'success' | 'info' | 'error') => void };

export const HealthRecords: React.FC<Props> = ({ onToast }) => {
  const [grouped, setGrouped] = useState<healthRecordService.GroupedHealthRecords>({});
  const [vitals, setVitals] = useState<VitalsLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [recordType, setRecordType] = useState<HealthRecordType>('allergy');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [recordedDate, setRecordedDate] = useState(new Date().toISOString().slice(0, 10));
  const [heartRate, setHeartRate] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [glucose, setGlucose] = useState('');
  const [weight, setWeight] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [records, vitalsHistory] = await Promise.all([
        healthRecordService.fetchHealthRecords(),
        healthRecordService.fetchVitalsHistory(),
      ]);
      setGrouped(records);
      setVitals(vitalsHistory);
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Could not load health records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const chartData = useMemo(() => {
    return [...vitals]
      .reverse()
      .slice(-14)
      .map((v) => ({
        date: v.logged_at?.slice(0, 10) ?? '',
        heart_rate: v.heart_rate ?? null,
        glucose: v.glucose_level ?? null,
      }));
  }, [vitals]);

  const addRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await healthRecordService.createHealthRecord({
        record_type: recordType,
        title: title.trim(),
        description: description.trim() || undefined,
        recorded_date: recordedDate,
      });
      setTitle('');
      setDescription('');
      onToast('Health record saved.', 'success');
      await load();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const removeRecord = async (id: number) => {
    try {
      await healthRecordService.deleteHealthRecord(id);
      onToast('Record deleted.', 'info');
      await load();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const submitVitals = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await healthRecordService.logVitals({
        heart_rate: heartRate ? Number(heartRate) : undefined,
        blood_pressure: bloodPressure || undefined,
        glucose_level: glucose ? Number(glucose) : undefined,
        weight_kg: weight ? Number(weight) : undefined,
      });
      setHeartRate('');
      setBloodPressure('');
      setGlucose('');
      setWeight('');
      onToast('Vitals logged.', 'success');
      await load();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Could not log vitals', 'error');
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500 py-8 text-center">Loading health records...</p>;
  }

  return (
    <div className="space-y-8">
      <section className="bg-white rounded-3xl border p-6 shadow-sm">
        <h3 className="font-bold text-[#003d9b] mb-4">Add Health Record</h3>
        <form onSubmit={addRecord} className="grid sm:grid-cols-2 gap-3 text-sm">
          <select value={recordType} onChange={(e) => setRecordType(e.target.value as HealthRecordType)} className="border rounded-xl px-3 py-2">
            {(Object.keys(TYPE_META) as HealthRecordType[]).map((t) => (
              <option key={t} value={t}>{TYPE_META[t].label}</option>
            ))}
          </select>
          <input type="date" value={recordedDate} onChange={(e) => setRecordedDate(e.target.value)} className="border rounded-xl px-3 py-2" />
          <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className="border rounded-xl px-3 py-2 sm:col-span-2" required />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="border rounded-xl px-3 py-2 sm:col-span-2 min-h-[80px]" />
          <button type="submit" className="sm:col-span-2 flex items-center justify-center gap-2 bg-[#003d9b] text-white py-2.5 rounded-xl font-bold">
            <Plus className="w-4 h-4" /> Save Record
          </button>
        </form>
      </section>

      {(Object.keys(TYPE_META) as HealthRecordType[]).map((type) => {
        const items = grouped[type] ?? [];
        if (items.length === 0) return null;
        return (
          <section key={type} className="bg-white rounded-3xl border p-6 shadow-sm">
            <h3 className={`inline-block text-xs font-bold px-3 py-1 rounded-full border mb-4 ${TYPE_META[type].badge}`}>
              {TYPE_META[type].label}
            </h3>
            <ul className="space-y-3">
              {items.map((r) => (
                <li key={r.id} className="flex justify-between gap-3 border rounded-xl p-3">
                  <div>
                    <p className="font-semibold text-sm">{r.title}</p>
                    {r.description && <p className="text-xs text-gray-600 mt-1">{r.description}</p>}
                    <p className="text-[10px] text-gray-400 mt-1">{r.recorded_date ?? r.created_at}</p>
                  </div>
                  <button type="button" onClick={() => removeRecord(r.id)} className="text-red-500 p-1 shrink-0" aria-label="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="bg-white rounded-3xl border p-6 shadow-sm">
        <h3 className="font-bold text-[#003d9b] mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5" /> Log Vitals
        </h3>
        <form onSubmit={submitVitals} className="grid sm:grid-cols-4 gap-3 text-sm mb-6">
          <input placeholder="Heart rate" value={heartRate} onChange={(e) => setHeartRate(e.target.value)} className="border rounded-xl px-3 py-2" />
          <input placeholder="BP e.g. 120/80" value={bloodPressure} onChange={(e) => setBloodPressure(e.target.value)} className="border rounded-xl px-3 py-2" />
          <input placeholder="Glucose mg/dL" value={glucose} onChange={(e) => setGlucose(e.target.value)} className="border rounded-xl px-3 py-2" />
          <input placeholder="Weight kg" value={weight} onChange={(e) => setWeight(e.target.value)} className="border rounded-xl px-3 py-2" />
          <button type="submit" className="sm:col-span-4 bg-emerald-600 text-white py-2.5 rounded-xl font-bold">Save Today&apos;s Vitals</button>
        </form>
        {chartData.length > 0 ? (
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line type="monotone" dataKey="heart_rate" stroke="#003d9b" strokeWidth={2} dot={false} name="Heart rate" />
                <Line type="monotone" dataKey="glucose" stroke="#059669" strokeWidth={2} dot={false} name="Glucose" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center">Log vitals to see your 14-day trend chart.</p>
        )}
      </section>
    </div>
  );
};

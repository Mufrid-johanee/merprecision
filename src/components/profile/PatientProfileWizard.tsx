/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';
import * as patientProfileService from '../../services/patientProfileService';

type Geodata = Record<string, Record<string, string[]>>;

type Props = {
  onComplete: () => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export const PatientProfileWizard: React.FC<Props> = ({ onComplete, onToast }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [geo, setGeo] = useState<Geodata>({});

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [village, setVillage] = useState('');

  useEffect(() => {
    fetch('/data/bd-geodata.json')
      .then((r) => r.json())
      .then(setGeo)
      .catch(() => onToast('Could not load location data.', 'error'));
  }, [onToast]);

  const divisions = useMemo(() => Object.keys(geo), [geo]);
  const districts = useMemo(() => (division ? Object.keys(geo[division] ?? {}) : []), [geo, division]);
  const upazilas = useMemo(
    () => (division && district ? geo[division]?.[district] ?? [] : []),
    [geo, division, district]
  );

  const submit = async () => {
    setLoading(true);
    try {
      await patientProfileService.savePatientProfile({
        name,
        dob,
        gender,
        blood_group: bloodGroup,
        division,
        district,
        upazila,
        village,
      });
      onToast('Profile saved successfully.', 'success');
      onComplete();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Failed to save profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-2xl font-bold text-[#003d9b] mb-2">Complete Your Patient Profile</h1>
        <p className="text-sm text-gray-500 mb-6">Step {step} of 3</p>

        {step === 1 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4 shadow-sm">
            <label className="block text-sm font-semibold">Full name</label>
            <input className="w-full border rounded-lg px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} required />
            <label className="block text-sm font-semibold">Date of birth</label>
            <input type="date" className="w-full border rounded-lg px-3 py-2" value={dob} onChange={(e) => setDob(e.target.value)} required />
            <label className="block text-sm font-semibold">Gender</label>
            <select className="w-full border rounded-lg px-3 py-2" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <label className="block text-sm font-semibold">Blood group</label>
            <select className="w-full border rounded-lg px-3 py-2" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
              {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4 shadow-sm">
            <label className="block text-sm font-semibold">Division</label>
            <select className="w-full border rounded-lg px-3 py-2" value={division} onChange={(e) => { setDivision(e.target.value); setDistrict(''); setUpazila(''); }}>
              <option value="">Select division</option>
              {divisions.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <label className="block text-sm font-semibold">District</label>
            <select className="w-full border rounded-lg px-3 py-2" value={district} onChange={(e) => { setDistrict(e.target.value); setUpazila(''); }} disabled={!division}>
              <option value="">Select district</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <label className="block text-sm font-semibold">Upazila</label>
            <select className="w-full border rounded-lg px-3 py-2" value={upazila} onChange={(e) => setUpazila(e.target.value)} disabled={!district}>
              <option value="">Select upazila</option>
              {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <label className="block text-sm font-semibold">Village / area</label>
            <input className="w-full border rounded-lg px-3 py-2" value={village} onChange={(e) => setVillage(e.target.value)} placeholder="Village or neighborhood" />
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-2xl border p-6 space-y-3 shadow-sm text-sm">
            <h2 className="font-bold text-[#003d9b] flex items-center gap-2"><Check className="w-5 h-5" /> Review</h2>
            <p><strong>Name:</strong> {name}</p>
            <p><strong>DOB:</strong> {dob}</p>
            <p><strong>Gender:</strong> {gender}</p>
            <p><strong>Blood group:</strong> {bloodGroup}</p>
            <p><strong>Location:</strong> {village}, {upazila}, {district}, {division}</p>
          </div>
        )}

        <div className="flex justify-between mt-6">
          <button type="button" disabled={step === 1} onClick={() => setStep((s) => s - 1)} className="flex items-center gap-1 px-4 py-2 border rounded-lg disabled:opacity-40">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={(step === 1 && (!name || !dob)) || (step === 2 && (!division || !district || !upazila || !village))}
              className="flex items-center gap-1 px-4 py-2 bg-[#003d9b] text-white rounded-lg disabled:opacity-40"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" disabled={loading} onClick={submit} className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold">
              {loading ? 'Saving...' : 'Submit profile'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

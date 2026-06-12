/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MEDICAL_COLLEGES, SPECIALTIES } from '../../data/medicalColleges';
import * as doctorProfileService from '../../services/doctorProfileService';

const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

type Props = {
  onSubmitted: () => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export const DoctorProfileWizard: React.FC<Props> = ({ onSubmitted, onToast }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('male');
  const [bmdc, setBmdc] = useState('');
  const [degree, setDegree] = useState('MBBS');
  const [college, setCollege] = useState(MEDICAL_COLLEGES[0]);
  const [passingYear, setPassingYear] = useState(String(new Date().getFullYear() - 5));
  const [experience, setExperience] = useState('1');
  const [specialty, setSpecialty] = useState(SPECIALTIES[0]);
  const [consultTypes, setConsultTypes] = useState<string[]>(['video']);
  const [languages, setLanguages] = useState<string[]>(['English']);
  const [fee, setFee] = useState('500');
  const [days, setDays] = useState<string[]>(['Sat', 'Sun']);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [certFile, setCertFile] = useState<File | null>(null);

  const toggle = (list: string[], val: string, set: (v: string[]) => void) => {
    set(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const submit = async () => {
    if (!certFile) {
      onToast('BMDC certificate is required.', 'error');
      return;
    }
    const fd = new FormData();
    fd.append('name', name);
    fd.append('dob', dob);
    fd.append('gender', gender);
    fd.append('bmdc_number', bmdc);
    fd.append('degree', degree);
    fd.append('medical_college', college);
    fd.append('passing_year', passingYear);
    fd.append('years_of_experience', experience);
    fd.append('specialty', specialty);
    consultTypes.forEach((c) => fd.append('consultation_types[]', c));
    languages.forEach((l) => fd.append('languages[]', l));
    fd.append('consultation_fee', fee);
    days.forEach((d) => fd.append('available_days[]', d));
    fd.append('schedule_start_time', startTime);
    fd.append('schedule_end_time', endTime);
    fd.append('bmdc_certificate', certFile);

    setLoading(true);
    try {
      await doctorProfileService.saveDoctorProfile(fd);
      onToast('Profile submitted. Awaiting admin approval.', 'success');
      onSubmitted();
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Submission failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-2xl font-bold text-[#003d9b] mb-2">Doctor Registration</h1>
        <p className="text-sm text-gray-500 mb-6">Step {step} of 5</p>

        {step === 1 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4">
            <input className="w-full border rounded-lg px-3 py-2" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="date" className="w-full border rounded-lg px-3 py-2" value={dob} onChange={(e) => setDob(e.target.value)} />
            <select className="w-full border rounded-lg px-3 py-2" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4">
            <input className="w-full border rounded-lg px-3 py-2" placeholder="BMDC number (e.g. A-12345)" value={bmdc} onChange={(e) => setBmdc(e.target.value.toUpperCase())} />
            <select className="w-full border rounded-lg px-3 py-2" value={degree} onChange={(e) => setDegree(e.target.value)}>
              {['MBBS', 'BDS', 'FCPS', 'MD', 'MS'].map((d) => <option key={d}>{d}</option>)}
            </select>
            <select className="w-full border rounded-lg px-3 py-2" value={college} onChange={(e) => setCollege(e.target.value)}>
              {MEDICAL_COLLEGES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="number" className="w-full border rounded-lg px-3 py-2" placeholder="Passing year" value={passingYear} onChange={(e) => setPassingYear(e.target.value)} />
            <input type="number" className="w-full border rounded-lg px-3 py-2" placeholder="Years of experience" value={experience} onChange={(e) => setExperience(e.target.value)} />
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4">
            <select className="w-full border rounded-lg px-3 py-2" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <div>
              <p className="text-sm font-semibold mb-2">Consultation types</p>
              {['video', 'audio', 'chat'].map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm mr-4 inline-flex">
                  <input type="checkbox" checked={consultTypes.includes(c)} onChange={() => toggle(consultTypes, c, setConsultTypes)} /> {c}
                </label>
              ))}
            </div>
            <div>
              <p className="text-sm font-semibold mb-2">Languages</p>
              {['Bengali', 'English', 'Chittagonian', 'Sylheti'].map((l) => (
                <label key={l} className="flex items-center gap-2 text-sm mr-4 inline-flex">
                  <input type="checkbox" checked={languages.includes(l)} onChange={() => toggle(languages, l, setLanguages)} /> {l}
                </label>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4">
            <input type="number" min={100} className="w-full border rounded-lg px-3 py-2" placeholder="Consultation fee (BDT)" value={fee} onChange={(e) => setFee(e.target.value)} />
            <div>
              <p className="text-sm font-semibold mb-2">Available days</p>
              {DAYS.map((d) => (
                <label key={d} className="inline-flex items-center gap-1 text-sm mr-3">
                  <input type="checkbox" checked={days.includes(d)} onChange={() => toggle(days, d, setDays)} /> {d}
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <input type="time" className="border rounded-lg px-3 py-2" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
              <input type="time" className="border rounded-lg px-3 py-2" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="bg-white rounded-2xl border p-6 space-y-4">
            <label className="block text-sm font-semibold">Upload BMDC certificate (PDF or image, max 5MB)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setCertFile(e.target.files?.[0] ?? null)} />
            <div className="text-sm bg-gray-50 rounded-lg p-4 space-y-1">
              <p><strong>{name}</strong> · {bmdc} · {degree}</p>
              <p>{specialty} · BDT {fee}</p>
              <p>{college} ({passingYear}) · {experience} yrs exp</p>
              <p>Days: {days.join(', ')} · {startTime}–{endTime}</p>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-6">
          <button type="button" disabled={step === 1} onClick={() => setStep((s) => s - 1)} className="flex items-center gap-1 px-4 py-2 border rounded-lg disabled:opacity-40">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          {step < 5 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)} className="flex items-center gap-1 px-4 py-2 bg-[#003d9b] text-white rounded-lg">
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" disabled={loading} onClick={submit} className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold">
              {loading ? 'Submitting...' : 'Submit for approval'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

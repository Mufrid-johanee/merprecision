/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import * as doctorProfileService from '../services/doctorProfileService';
import { 
  Users, 
  Clock, 
  AlertCircle, 
  TrendingUp, 
  FolderHeart, 
  Star, 
  FolderPlus, 
  Check, 
  ArrowRight,
  ShieldCheck,
  Video,
  ClipboardList,
  Search,
  FileText,
  Save
} from 'lucide-react';

export const PhysicianDashboard: React.FC = () => {
  const { 
    queue, 
    urgentMessages, 
    appointments, 
    admitPatient, 
    addToast,
    updatePatientNotes,
    doctorProfile,
    reloadSession,
  } = useApp();

  const doctorName = doctorProfile?.name ?? 'Doctor';
  const doctorInitials = doctorName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const bmdcLabel = doctorProfile?.bmdc_number ? `BMDC: ${doctorProfile.bmdc_number}` : 'Complete profile for BMDC verification';
  const specialtyLabel = doctorProfile?.specialty ?? 'Specialist';

  const [approvedAlerts, setApprovedAlerts] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [localNotes, setLocalNotes] = useState<Record<string, string>>({});
  const [isOnline, setIsOnline] = useState(false);
  const [earnings, setEarnings] = useState<doctorProfileService.DoctorEarnings | null>(null);
  const [consultationFee, setConsultationFee] = useState('');
  const [feeSaving, setFeeSaving] = useState(false);

  useEffect(() => {
    reloadSession();
    doctorProfileService.fetchDoctorEarnings().then(setEarnings).catch(() => {});
  }, [reloadSession]);

  useEffect(() => {
    setIsOnline(doctorProfile?.is_online ?? false);
    if (doctorProfile?.consultation_fee != null) {
      setConsultationFee(String(doctorProfile.consultation_fee));
    } else if (earnings?.consultation_fee != null) {
      setConsultationFee(String(earnings.consultation_fee));
    }
  }, [doctorProfile?.is_online, doctorProfile?.consultation_fee, earnings?.consultation_fee]);

  const handleToggleOnline = async () => {
    try {
      const res = await doctorProfileService.toggleDoctorOnline();
      setIsOnline(res.is_online);
      console.log('[DOCTOR] Doctor status updated:', res.is_online ? 'online' : 'offline');
      addToast(res.is_online ? 'You are now online.' : 'You are now offline.', 'success');
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Could not update status', 'error');
    }
  };

  const handleSaveConsultationFee = async () => {
    const fee = Number(consultationFee);
    if (!Number.isFinite(fee) || fee < 100) {
      addToast('Consultation fee must be at least 100 BDT.', 'error');
      return;
    }
    setFeeSaving(true);
    try {
      const res = await doctorProfileService.updateConsultationFee(fee);
      setConsultationFee(String(res.consultation_fee));
      addToast('Consultation fee updated.', 'success');
      await reloadSession();
      doctorProfileService.fetchDoctorEarnings().then(setEarnings).catch(() => {});
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Could not update fee', 'error');
    } finally {
      setFeeSaving(false);
    }
  };

  const handleApproveAlert = (id: string, title: string) => {
    setApprovedAlerts(prev => ({ ...prev, [id]: true }));
    addToast(`Clinical authorization recorded for: ${title}`, 'success');
  };

  const completedSessions = appointments.filter(appt => appt.status === 'completed');

  // Filter queue based on doctor search query
  const filteredQueue = queue.filter(patient => 
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        
        {/* Clinician Welcome Banner */}
        <section className="bg-gradient-to-r from-[#003d9b] to-[#0a2540] text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden border border-white/5">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="h-full w-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
          </div>

          <div className="flex items-center gap-4 relative z-10 font-display">
            <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/20 shadow-md flex items-center justify-center text-xl font-black">
              {doctorInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black font-display tracking-tight">Welcome Back, Dr. {doctorName}</h1>
                <span className="bg-[#76f3ea]/20 text-[#76f3ea] px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider border border-[#76f3ea]/20 uppercase">{specialtyLabel}</span>
              </div>
              <p className="text-xs text-blue-200 mt-1">{bmdcLabel}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 relative z-10 items-center">
            <button
              type="button"
              onClick={handleToggleOnline}
              className={`px-4 py-2 rounded-xl text-sm font-bold border-2 ${isOnline ? 'bg-emerald-500 border-emerald-400 text-white' : 'bg-red-600 border-red-500 text-white'}`}
            >
              {isOnline ? 'Online' : 'Offline'}
            </button>
          </div>

          <div className="flex gap-4 relative z-10 text-xs font-bold text-[#76f3ea] bg-white/10 p-3 rounded-xl border border-white/10 w-full lg:w-auto mt-4 lg:mt-0">
            <div>
              <p className="text-white/60 text-[9px]">TODAY&apos;S PATIENTS</p>
              <p className="text-xl text-white">{earnings?.today_patients ?? '—'}</p>
            </div>
            <div>
              <p className="text-white/60 text-[9px]">COMPLETED</p>
              <p className="text-xl text-white">{earnings?.completed_consultations ?? '—'}</p>
            </div>
            <div>
              <p className="text-white/60 text-[9px]">AVG RATING</p>
              <p className="text-xl text-white">{earnings?.average_rating ?? '—'}</p>
            </div>
            <div>
              <p className="text-white/60 text-[9px]">TOTAL EARNINGS (BDT)</p>
              <p className="text-xl text-white">{earnings?.total_earnings?.toLocaleString() ?? '—'}</p>
            </div>
          </div>

        </section>

        <section className="bg-white p-6 border border-gray-200 rounded-3xl shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 justify-between">
            <div>
              <h3 className="text-md font-extrabold text-gray-900 font-display">Consultation Fee</h3>
              <p className="text-[10px] text-gray-400 mt-1">Set the fee patients pay per telemedicine appointment (BDT).</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-40">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">BDT </span>
                <input
                  type="number"
                  min={100}
                  step={50}
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                  className="w-full pl-7 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#003d9b]"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveConsultationFee}
                disabled={feeSaving}
                className="px-5 py-2.5 bg-[#003d9b] text-white rounded-xl text-xs font-bold hover:bg-[#0052cc] disabled:opacity-50 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {feeSaving ? 'Saving...' : 'Save Fee'}
              </button>
            </div>
          </div>
        </section>

        {/* Workspace Bento 3 Column Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUMN 1 & COLUMN 2 (Span 8): Patient Waiting Queue */}
          <div className="lg:col-span-8 space-y-8">
                       {/* Virtual Video Consultation Room Waiting List */}
            <div className="bg-white p-6 border border-gray-200 rounded-3xl shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-md font-extrabold text-gray-900 font-display">Virtual Waiting Room</h3>
                  <p className="text-[10px] text-gray-400 font-sans">Patients with confirmed appointments waiting for consultation.</p>
                </div>
                <span className="bg-blue-50 text-[#003d9b] font-bold text-xs px-3 py-1 rounded-full border border-blue-100 flex items-center gap-1 self-start sm:self-auto">
                  <Users className="w-3.5 h-3.5" /> {queue.length} Pending
                </span>
              </div>

              {/* Search Bar */}
              <div className="mb-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Type a patient's name to search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#003d9b] focus:bg-white transition-all text-gray-950 placeholder-gray-400"
                />
              </div>

              {/* Waiting patient cards */}
              <div className="space-y-4">
                {filteredQueue.map((patient) => (
                  <div 
                    key={patient.id}
                    className="p-5 border border-gray-150 bg-gray-50/50 hover:bg-white rounded-2xl transition-all duration-300 flex flex-col gap-4 hover:shadow-md"
                  >
                    {/* Top Section: Patient info & Admission button */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[#dfe8ff] text-[#003d9b] border flex items-center justify-center font-bold text-sm">
                          {patient.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-950 text-sm font-display">{patient.name}</h4>
                            <span className="text-[10px] bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-700" /> Wait: {patient.waitingTime}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Chief Complaint: <span className="text-gray-900 font-bold">&quot;{patient.reason}&quot;</span></p>
                          {patient.tags.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mt-2">
                            {patient.tags.map((tag, i) => (
                              <span key={i} className="text-[9px] bg-[#dfe8ff] text-[#003d9b] border border-blue-100 px-2.5 py-0.5 rounded-full font-bold">{tag}</span>
                            ))}
                          </div>
                          )}
                        </div>
                      </div>

                      <button 
                        onClick={() => admitPatient(patient.id)}
                        className="bg-[#003d9b] hover:bg-[#0d56d0] text-white px-5 py-3 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5 self-stretch sm:self-auto justify-center cursor-pointer"
                      >
                        <Video className="w-4 h-4 fill-current" /> Emit Admission
                      </button>
                    </div>

                    {/* Bottom Section: Integrated Clinical Notes Text Area */}
                    <div className="border-t border-gray-150 pt-3.5">
                      <div className="flex items-center gap-1.5 mb-2 text-xs font-bold text-gray-700">
                        <FileText className="w-3.5 h-3.5 text-gray-400" />
                        <span>Clinical Notes</span>
                        {patient.clinicalNotes && (
                          <span className="text-[9px] bg-emerald-50 text-[#006a65] border border-emerald-100 font-extrabold px-2.5 py-0.5 rounded-full ml-1">
                            Recorded Notes
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <textarea
                          placeholder="Record immediate pre-consultation notes, specific clinical findings..."
                          value={localNotes[patient.id] !== undefined ? localNotes[patient.id] : (patient.clinicalNotes || '')}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLocalNotes(prev => ({ ...prev, [patient.id]: val }));
                          }}
                          className="flex-grow p-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-1 focus:ring-[#003d9b] text-xs font-semibold leading-normal min-h-[50px] resize-none text-gray-950 placeholder-gray-400"
                        />
                        <button
                          onClick={() => {
                            const noteText = localNotes[patient.id] !== undefined ? localNotes[patient.id] : (patient.clinicalNotes || '');
                            updatePatientNotes(patient.id, noteText);
                            addToast(`Clinical notes recorded for ${patient.name}.`, 'success');
                          }}
                          className="bg-gray-100 hover:bg-[#003d9b] hover:text-white text-gray-700 px-3 py-2 rounded-xl transition-all border border-gray-200 flex flex-col items-center justify-center gap-1 text-[10px] font-extrabold cursor-pointer h-auto shrink-0 w-16"
                          title="Save Clinical Note"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredQueue.length === 0 && queue.length > 0 && (
                  <div className="text-center py-8 bg-gray-50/50 border border-dashed rounded-3xl p-6">
                    <Search className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="font-extrabold text-gray-800 text-sm font-display">No Patients Found</p>
                    <p className="text-[10px] text-gray-500">No active queue entries matched "{searchQuery}"</p>
                  </div>
                )}

                {queue.length === 0 && (
                  <div className="text-center py-12 bg-white">
                    <Check className="w-12 h-12 text-emerald-600 bg-emerald-50 rounded-full p-2.5 mx-auto mb-3 animate-bounce" />
                    <p className="font-extrabold text-gray-900 text-sm font-display">Waiting Room is Empty</p>
                    <p className="text-[10px] text-gray-500">All scheduled patient intake consultations are concluded.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Historic Consultations Logs Table */}
            <div className="bg-white p-6 border border-gray-200 rounded-3xl shadow-xs">
              <h3 className="text-md font-extrabold text-gray-900 font-display mb-4">Completed Consultation Logs</h3>
              <div className="overflow-x-auto text-xs font-semibold text-gray-700">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-150">
                      <th className="p-3 text-gray-400 font-sans text-[10px] uppercase">Patient</th>
                      <th className="p-3 text-gray-400 font-sans text-[10px] uppercase">Record Type</th>
                      <th className="p-3 text-gray-400 font-sans text-[10px] uppercase">Completed Slot</th>
                      <th className="p-3 text-gray-400 font-sans text-[10px] uppercase text-right">Triage Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {completedSessions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-center text-gray-400 text-xs">
                          No completed consultations yet. Finished appointments will appear here.
                        </td>
                      </tr>
                    ) : (
                    completedSessions.map((hist) => (
                      <tr key={hist.id} className="hover:bg-gray-50/50">
                        <td className="p-3 font-bold text-gray-950 font-display">{hist.doctorName}</td>
                        <td className="p-3 text-gray-500">{hist.reason}</td>
                        <td className="p-3 font-mono">{hist.date} {hist.timeSlot}</td>
                        <td className="p-3 text-right">
                          <span className="bg-emerald-50 border border-emerald-100 text-[#006a65] font-bold text-[9px] px-2 py-0.5 rounded-full">
                            Completed
                          </span>
                        </td>
                      </tr>
                    ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

          {/* COLUMN 3: Urgent Messages & Lab Notifications Checklist (Span 4) */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Urgent Lab Notification Signals Card */}
            <div className="bg-white p-5 border border-gray-200 rounded-3xl shadow-sm">
              <div className="flex items-center gap-1.5 text-[#ba1a1a] mb-4">
                <AlertCircle className="w-5 h-5 fill-current text-[#ba1a1a] animate-pulse" />
                <h3 className="text-xs font-black uppercase tracking-wider font-display text-gray-900">Urgent Critical Warnings</h3>
              </div>

              {/* Lab List Alerts */}
              <div className="space-y-4">
                {urgentMessages.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-6">No urgent alerts at this time.</p>
                ) : (
                urgentMessages.map((msg) => {
                  const isApproved = approvedAlerts[msg.id];

                  return (
                    <div 
                      key={msg.id} 
                      className={`p-4 rounded-2xl border transition-all ${
                        isApproved 
                          ? 'bg-emerald-50 border-emerald-150 text-emerald-800 opacity-60' 
                          : 'bg-[#ffdad6] border-[#ffb4ab] text-gray-900'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isApproved ? 'text-emerald-700 font-bold' : 'text-[#ba1a1a] font-bold'}`}>
                          {isApproved ? 'Clinical Action Recorded' : msg.type === 'lab' ? 'Lab Alarm' : 'Refill Demand'}
                        </span>
                        <span className="text-[9px] text-gray-400 font-semibold">{msg.time}</span>
                      </div>
                      
                      <h4 className="font-extrabold text-[13px] font-display">{msg.title}</h4>
                      <p className="text-[11px] text-gray-700 leading-normal mt-1 mb-3 font-sans">
                        {msg.content}
                      </p>

                      {isApproved ? (
                        <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-extrabold">
                          <Check className="w-4 h-4" /> Acknowledged by Dr. {doctorName}
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleApproveAlert(msg.id, msg.title)}
                          className="w-full bg-[#ba1a1a] hover:bg-[#a01616] text-white py-2 rounded-xl text-[11px] font-extrabold shadow-sm flex items-center justify-center gap-1"
                        >
                          Approve Authorization
                        </button>
                      )}
                    </div>
                  );
                })
                )}
              </div>
            </div>

            {/* Clinic Operational standards */}
            <div className="bg-white p-5 border border-gray-200 rounded-3xl shadow-sm space-y-3">
              <div className="flex items-center gap-1.5 text-[#003d9b]">
                <ShieldCheck className="w-5 h-5" />
                <h4 className="text-xs font-black uppercase tracking-wider font-display text-gray-900">Security Credentials</h4>
              </div>
              <p className="text-[10px] text-gray-500 leading-relaxed font-sans font-semibold">
                This endpoint logs clinician entries into audit ledgers as mandated by HIPAA Security Rule 164.312(b). Ensure VPN access.
              </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
};

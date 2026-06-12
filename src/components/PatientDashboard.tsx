/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { 
  Heart, 
  Activity, 
  Clock, 
  FileText, 
  Download, 
  UserCheck, 
  Calendar, 
  Pill, 
  Sparkles, 
  ChevronRight, 
  TrendingUp, 
  AlertCircle, 
  Settings, 
  Plus, 
  Video,
  PhoneCall
} from 'lucide-react';
import { BmiCalculator } from './patient/BmiCalculator';
import { PrescriptionHistory } from './patient/PrescriptionHistory';
import { DoctorReviewModal } from './patient/DoctorReviewModal';
import { OrderHistory } from './patient/OrderHistory';
import { HealthRecords } from './patient/HealthRecords';
import { EmergencyHelplineModal } from './patient/EmergencyHelplineModal';
import { PatientCallModal } from './patient/PatientCallModal';
import { fetchPatientAppointments, type UpcomingAppointment } from '../services/appointmentService';
import { requestNotificationPermission } from '../hooks/useAppointmentReminders';

export const PatientDashboard: React.FC = () => {
  const { 
    appointments, 
    prescriptions, 
    reports, 
    vitals, 
    vitalsHistory, 
    updateVitals, 
    refillPrescription, 
    cancelAppointment, 
    addToast,
    patientProfile,
    authUser,
  } = useApp();
  const navigate = useNavigate();

  const displayName = patientProfile?.name ?? authUser?.name ?? authUser?.email ?? 'Patient';
  const patientId = patientProfile?.id ? `MP-${patientProfile.id}` : authUser?.id ? `MP-${authUser.id}` : '—';
  const locationLabel = patientProfile
    ? [patientProfile.village, patientProfile.upazila, patientProfile.district].filter(Boolean).join(', ')
    : 'Complete your profile for location details';
  const hasVitals = vitals.heartRate > 0 || vitals.glucose > 0;
  const initials = displayName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() || 'P';

  // Local state for direct heart/glucose logging inputs
  const [showLogModal, setShowLogModal] = useState(false);
  const [logHeartRate, setLogHeartRate] = useState(vitals.heartRate);
  const [logGlucose, setLogGlucose] = useState(vitals.glucose);
  const [logSleep, setLogSleep] = useState(vitals.sleep);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<UpcomingAppointment | null>(null);
  const [pastAppointments, setPastAppointments] = useState<UpcomingAppointment[]>([]);
  const [dashboardSection, setDashboardSection] = useState<'overview' | 'health'>('overview');
  const [callAppointment, setCallAppointment] = useState<{ id: string; doctorName: string } | null>(null);

  useEffect(() => {
    fetchPatientAppointments()
      .then(setPastAppointments)
      .catch(() => setPastAppointments([]));
  }, [appointments]);

  const activeAppts = appointments.filter(appt => appt.status === 'upcoming');
  const finishedAppts = appointments.filter(appt => appt.status === 'completed' || appt.status === 'cancelled');
  const reviewable = pastAppointments.filter((a) => a.status === 'completed' && !a.has_review);

  const handleUpdateVitalsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateVitals(Number(logHeartRate), Number(logGlucose), Number(logSleep));
    setShowLogModal(false);
  };

  const handleDownloadReport = (name: string) => {
    addToast('Medical report downloads will be available once your doctor uploads records.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-6 md:px-12 space-y-8">
        
        {/* Patient Hero Welcome Profile area */}
        <section className="bg-gradient-to-r from-[#003d9b] to-[#0d56d0] text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden border border-white/5">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="h-full w-full bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]"></div>
          </div>

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-white/15 border-2 border-white/20 shadow-md flex items-center justify-center text-xl font-black">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black font-display tracking-tight">{displayName}</h1>
                <span className="bg-white/15 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-white/10">ID: {patientId}</span>
              </div>
              <p className="text-xs text-blue-200 mt-1">{locationLabel}</p>
              {patientProfile?.blood_group && (
                <p className="text-[10px] text-blue-100/80 mt-0.5">Blood group: {patientProfile.blood_group}</p>
              )}
            </div>
          </div>

          <button 
            onClick={() => setShowLogModal(true)}
            className="bg-[#76f3ea] hover:bg-[#5cdcd3] text-gray-950 font-extrabold text-xs px-5 py-3 rounded-xl transition-all shadow-md flex items-center gap-1.5 relative z-10"
          >
            <Plus className="w-4 h-4 text-gray-900 stroke-[2.5]" /> Log Vitals Now
          </button>
        </section>

        <div className="flex gap-2 border-b border-gray-200 pb-1">
          <button
            type="button"
            onClick={() => setDashboardSection('overview')}
            className={`px-4 py-2 text-sm font-bold rounded-t-lg ${dashboardSection === 'overview' ? 'text-[#003d9b] border-b-2 border-[#003d9b]' : 'text-gray-500'}`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setDashboardSection('health')}
            className={`px-4 py-2 text-sm font-bold rounded-t-lg ${dashboardSection === 'health' ? 'text-[#003d9b] border-b-2 border-[#003d9b]' : 'text-gray-500'}`}
          >
            Health Records
          </button>
        </div>

        {dashboardSection === 'health' ? (
          <HealthRecords onToast={addToast} />
        ) : (
          <>
        {/* Notification permission banner */}
        {typeof Notification !== 'undefined' && Notification.permission === 'default' && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-amber-900 font-semibold">
              Enable browser notifications to get reminded 15 minutes before your appointments.
            </p>
            <button
              type="button"
              onClick={() => requestNotificationPermission()}
              className="text-xs font-bold bg-amber-600 text-white px-4 py-2 rounded-lg shrink-0"
            >
              Enable Reminders
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-4">
          <BmiCalculator />
          <button
            type="button"
            onClick={() => setEmergencyOpen(true)}
            className="bg-red-600 hover:bg-red-700 text-white rounded-2xl p-5 font-bold flex flex-col items-center justify-center gap-2 shadow-lg"
          >
            <PhoneCall className="w-8 h-8" />
            Emergency Helpline
          </button>
        </div>

        <PrescriptionHistory />
        <OrderHistory onToast={addToast} />

        <DoctorReviewModal
          appointmentId={reviewTarget?.id ?? 0}
          doctorName={reviewTarget?.doctor_name ?? ''}
          open={!!reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSubmitted={() => fetchPatientAppointments().then(setPastAppointments)}
          onToast={addToast}
        />

        <EmergencyHelplineModal open={emergencyOpen} onClose={() => setEmergencyOpen(false)} />

        <PatientCallModal
          open={!!callAppointment}
          appointmentId={callAppointment?.id ?? ''}
          doctorName={callAppointment?.doctorName ?? ''}
          onClose={() => setCallAppointment(null)}
          onToast={addToast}
        />

        {/* Dashboard 3-Column Bento Layout */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUMN 1 & COLUMN 2 (Left Span 8): Vitals & Reports */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Vitals Summary List Card Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              {/* Heart rate vitals meter with Fira Mono-type look */}
              <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs transition-transform hover:-translate-y-1 duration-350">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-display">HEART RATE</span>
                  <span className="bg-red-50 text-red-700 p-1.5 rounded-xl border border-red-100">
                    <Heart className="w-4 h-4 fill-current animate-pulse text-red-600" />
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-black text-gray-950 tracking-tight font-mono">{hasVitals ? vitals.heartRate : '—'}</span>
                  <span className="text-xs font-bold text-gray-500">bpm</span>
                </div>
                <span className="bg-gray-50 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-200">
                  {hasVitals ? 'Self-reported' : 'Not logged yet'}
                </span>
              </div>

              {/* Glucose meter */}
              <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs transition-transform hover:-translate-y-1 duration-350">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-display">BLOOD SUGAR</span>
                  <span className="bg-amber-50 text-amber-700 p-1.5 rounded-xl border border-amber-100">
                    <Activity className="w-4 h-4 text-amber-600" />
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-black text-gray-950 tracking-tight font-mono">{hasVitals ? vitals.glucose : '—'}</span>
                  <span className="text-xs font-bold text-gray-500">mg/dL</span>
                </div>
                <span className="bg-gray-50 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-200">
                  {hasVitals ? 'Self-reported' : 'Not logged yet'}
                </span>
              </div>

              {/* Blood Pressure meter */}
              <div className="bg-white p-5 border border-gray-200 rounded-2xl shadow-xs transition-transform hover:-translate-y-1 duration-350">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-display">BLOOD PRESSURE</span>
                  <span className="bg-[#e7eeff] text-[#003d9b] p-1.5 rounded-xl border border-blue-105">
                    <TrendingUp className="w-4 h-4 text-[#003d9b]" />
                  </span>
                </div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-black text-gray-950 tracking-tight font-mono">{vitals.bloodPressure}</span>
                  <span className="text-xs font-bold text-gray-500">mmHg</span>
                </div>
                <span className="bg-gray-50 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-200">
                  Log vitals to track
                </span>
              </div>
            </div>

            {/* Recharts Vital history area area */}
            <div className="bg-white p-6 border border-gray-200 rounded-3xl shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-md font-extrabold text-gray-900 font-display">Physical Telemetry Timeline</h3>
                  <p className="text-[10px] text-gray-400 font-sans">Heart rate from your self-reported logs.</p>
                </div>
                {hasVitals && (
                  <span className="text-xs font-bold text-[#003d9b]">Personal log</span>
                )}
              </div>

              {vitalsHistory.length > 0 ? (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart 
                    data={vitalsHistory}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <XAxis 
                      dataKey="time" 
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }}
                    />
                    <YAxis 
                      domain={[60, 100]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 'bold' }}
                    />
                    <Tooltip 
                      contentStyle={{ background: '#091c35', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                      labelStyle={{ color: '#00e5ff' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="heartRate" 
                      stroke="#003d9b" 
                      strokeWidth={3} 
                      fill="rgba(0, 61, 155, 0.08)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              ) : (
                <p className="text-xs text-gray-400 text-center py-8">No vitals logged yet. Use &quot;Log Vitals Now&quot; to start tracking.</p>
              )}
            </div>

            {/* Secure Medical Reports Records Library */}
            <div className="bg-white p-6 border border-gray-200 rounded-3xl shadow-xs">
              <h3 className="text-md font-extrabold text-gray-900 font-display mb-4">Medical Records &amp; Lab Documents</h3>
              {reports.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">No medical records uploaded yet. Records from your consultations will appear here.</p>
              ) : (
              <div className="divide-y divide-gray-100">
                {reports.map((doc) => (
                  <div key={doc.id} className="py-4 flex items-center justify-between hover:bg-gray-50/50 px-2 rounded-xl transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-900 font-display">{doc.name}</p>
                        <p className="text-[10px] text-gray-400 font-semibold">{doc.date} • Issuer: {doc.doctorName}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDownloadReport(doc.name)}
                      className="p-2 cursor-pointer text-gray-400 hover:text-[#003d9b] hover:bg-gray-100 rounded-lg transition-all"
                      title="Download PDF Log"
                    >
                      <Download className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ))}
              </div>
              )}
            </div>
          </div>

          {/* COLUMN 3 (Right Span 4): Appointments & Medications */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Appointments Section */}
            <div className="bg-white p-5 border border-gray-200 rounded-3xl shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider font-display">Appointments</h3>
                <button 
                  onClick={() => navigate('/patient/search')}
                  className="text-xs font-extrabold text-[#003d9b] hover:underline flex items-center gap-0.5"
                >
                  Book New <ChevronRight className="w-3 h-3 stroke-[2.5]" />
                </button>
              </div>

              {/* Active upcoming lists */}
              <div className="space-y-4">
                {activeAppts.map((appt) => (
                  <div key={appt.id} className="p-4 bg-blue-50/40 rounded-2xl border border-blue-105 space-y-3">
                    <div className="flex items-center gap-3">
                      <img className="w-10 h-10 rounded-full object-cover border" src={appt.doctorAvatar} alt={appt.doctorName} />
                      <div>
                        <p className="text-xs font-extrabold text-gray-900 font-display">{appt.doctorName}</p>
                        <p className="text-[10px] text-[#003d9b] font-bold uppercase">{appt.doctorSpecialty}</p>
                      </div>
                    </div>
                    <div className="flex items-center text-xs font-semibold text-gray-600 gap-1.5 bg-white p-2.5 rounded-lg border border-gray-100">
                      <Calendar className="w-4 h-4 text-[#003d9b]" />
                      <span>{appt.date} at {appt.timeSlot}</span>
                    </div>

                    <div className="p-2.5 bg-blue-50 text-[#003d9b] border border-blue-100 rounded-xl text-[10px] font-bold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Scheduled: {appt.date} at {appt.timeSlot}
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => setCallAppointment({ id: appt.id, doctorName: appt.doctorName })}
                        className="flex-1 bg-[#003d9b] text-white py-2 text-xs font-bold rounded-lg hover:bg-[#0052cc] transition-colors flex items-center justify-center gap-1"
                      >
                        <Video className="w-3.5 h-3.5 fill-current" /> Join Call
                      </button>
                      <button 
                        onClick={() => cancelAppointment(appt.id)}
                        className="text-xs font-semibold text-gray-400 hover:text-[#ba1a1a] hover:bg-[#ba1a1a]/5 px-3 py-2 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}

                {activeAppts.length === 0 && (
                  <div className="text-center py-8">
                    <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs font-extrabold text-gray-900 font-display">No bookings pending</p>
                    <p className="text-[10px] text-gray-400">Need immediate help? Browse verified specialists.</p>
                  </div>
                )}

                {reviewable.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-gray-100">
                    <h4 className="text-[10px] font-extrabold text-gray-400 uppercase mb-3">Rate completed visits</h4>
                    {reviewable.map((appt) => (
                      <div key={appt.id} className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl mb-2 flex justify-between items-center gap-2">
                        <div>
                          <p className="text-xs font-bold">{appt.doctor_name}</p>
                          <p className="text-[10px] text-gray-500">{appt.date}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReviewTarget(appt)}
                          className="text-[10px] font-bold bg-[#003d9b] text-white px-3 py-1.5 rounded-lg"
                        >
                          Leave Review
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Current Medicines tracker */}
            <div className="bg-white p-5 border border-gray-200 rounded-3xl shadow-sm">
              <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-wider font-display mb-4">Current Medications</h3>
              {prescriptions.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">No active prescriptions. Medicines prescribed during consultations will appear here.</p>
              ) : (
              <div className="space-y-4">
                {prescriptions.map((prx) => (
                  <div key={prx.id} className="p-4 bg-gray-50/70 border border-gray-150 rounded-2xl flex flex-col justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className={`p-2 rounded-xl h-fit border ${prx.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-900 border-amber-200'}`}>
                        <Pill className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-gray-900 font-display">{prx.medicineName}</p>
                        <p className="text-[10px] text-gray-500 font-semibold">{prx.dosage}</p>
                        <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Refills left: {prx.refillsLeft}</span>
                      </div>
                    </div>

                    {prx.status === 'refill_required' ? (
                      <button 
                        onClick={() => refillPrescription(prx.id)}
                        className="w-full bg-[#ba1a1a] hover:bg-[#a01616] text-white py-2 text-xs font-extrabold rounded-lg shadow-sm"
                      >
                        Request Pharmacy Refill
                      </button>
                    ) : (
                      <button 
                        disabled
                        className="w-full border border-gray-200 bg-gray-100 text-gray-400 py-1.5 text-xs font-semibold rounded-lg cursor-not-allowed"
                      >
                        Refills Current (Exp: {prx.expiryDate})
                      </button>
                    )}
                  </div>
                ))}
              </div>
              )}
            </div>

          </div>
        </main>
          </>
        )}
      </div>

      {/* Log Vitals Modal overlay */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 bg-[#091c35]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#003d9b] p-5 text-white">
              <h3 className="font-extrabold font-display text-sm">Log Electronic Vitals</h3>
              <p className="text-[10px] text-blue-200 mt-1">Updates live wellness telemetry and clinic record sheets.</p>
            </div>

            <form onSubmit={handleUpdateVitalsSubmit} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-gray-700 mb-1.5">Heart Rate (bpm)</label>
                <input 
                  type="number" 
                  value={logHeartRate}
                  onChange={(e) => setLogHeartRate(Number(e.target.value))}
                  min="40"
                  max="200"
                  className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-[#003d9b]"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-1.5">Blood Glucose (mg/dL)</label>
                <input 
                  type="number" 
                  value={logGlucose}
                  onChange={(e) => setLogGlucose(Number(e.target.value))}
                  min="50"
                  max="400"
                  className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-[#003d9b]"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-1.5">Sleep Night Range (hours)</label>
                <input 
                  type="number" 
                  step="0.5"
                  value={logSleep}
                  onChange={(e) => setLogSleep(Number(e.target.value))}
                  min="2"
                  max="14"
                  className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-[#003d9b]"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2 border-t text-xs font-bold">
                <button 
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex-1 border text-gray-500 py-2.5 rounded-lg hover:bg-gray-100"
                >
                  Close
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg"
                >
                  Save Metrics
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

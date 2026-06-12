/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Calendar, Clock, FileText, ChevronRight, Check, Loader2, CreditCard, X } from 'lucide-react';
import * as doctorService from '../services/doctorService';
import * as appointmentService from '../services/appointmentService';
import * as paymentService from '../services/paymentService';
import type { TimeSlot } from '../services/doctorService';

function buildDateOptions(count = 14) {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const label =
      i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const sub = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { iso, label, sub };
  });
}

export const BookAppointment: React.FC = () => {
  const { doctors, selectedDoctorId, setSelectedDoctorId, addToast, isAuthenticated, openAuth } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [localDoctorId, setLocalDoctorId] = useState(selectedDoctorId || doctors[0]?.id || '');
  const [selectedDateIso, setSelectedDateIso] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [reason, setReason] = useState('Symptomatic consultation');
  const [symptoms, setSymptoms] = useState('');
  const [hipaaConsent, setHipaaConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pendingAppointmentId, setPendingAppointmentId] = useState<string | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [consultationFee, setConsultationFee] = useState(0);

  const dateOptions = useMemo(() => buildDateOptions(14), []);

  useEffect(() => {
    if (selectedDoctorId) setLocalDoctorId(selectedDoctorId);
  }, [selectedDoctorId]);

  useEffect(() => {
    if (!selectedDateIso && dateOptions[0]) {
      setSelectedDateIso(dateOptions[0].iso);
    }
  }, [dateOptions, selectedDateIso]);

  const activeDoctor = useMemo(() => doctors.find((d) => d.id === localDoctorId), [doctors, localDoctorId]);

  const loadSlots = useCallback(async () => {
    if (!localDoctorId || !selectedDateIso) return;
    setSlotsLoading(true);
    setSelectedSlot(null);
    try {
      const available = await doctorService.fetchAvailableSlots(localDoctorId, selectedDateIso);
      setSlots(available);
    } catch (e) {
      setSlots([]);
      addToast(e instanceof Error ? e.message : 'Could not load time slots', 'error');
    } finally {
      setSlotsLoading(false);
    }
  }, [localDoctorId, selectedDateIso, addToast]);

  useEffect(() => {
    if (step === 1 && localDoctorId && selectedDateIso) {
      loadSlots();
    }
  }, [step, localDoctorId, selectedDateIso, loadSlots]);

  const handleSubmitBooking = async () => {
    if (!hipaaConsent || !selectedSlot || !localDoctorId) return;
    if (!isAuthenticated) {
      openAuth();
      return;
    }
    setSubmitting(true);
    try {
      const booked = await appointmentService.bookAppointment({
        doctor_id: Number(localDoctorId),
        date: selectedDateIso,
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time,
        reason,
        symptoms,
      });
      setPendingAppointmentId(booked.id);
      setConsultationFee(activeDoctor?.consultation_fee ?? activeDoctor?.cost ?? 500);
      setPaymentModalOpen(true);
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Booking failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleProceedToPayment = async () => {
    if (!pendingAppointmentId) return;
    setPaymentLoading(true);
    try {
      const { gateway_url } = await paymentService.initiateAppointmentPayment(pendingAppointmentId);
      window.location.href = gateway_url;
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Payment initiation failed', 'error');
      setPaymentLoading(false);
    }
  };

  const handleCancelPayment = () => {
    setPaymentModalOpen(false);
    setPendingAppointmentId(null);
    addToast('Appointment created. Complete payment from your dashboard to confirm.', 'info');
    setStep(1);
    navigate('/patient/dashboard');
  };

  const selectedDateLabel = dateOptions.find((d) => d.iso === selectedDateIso);

  return (
    <div className="min-h-screen bg-[#f9f9ff] pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-6">
        <section className="mb-8 bg-white p-5 rounded-2xl border border-gray-150 flex justify-between items-center shadow-xs">
          {[
            { n: 1, label: 'Schedule' },
            { n: 2, label: 'Symptoms' },
            { n: 3, label: 'Review' },
          ].map((s, i) => (
            <React.Fragment key={s.n}>
              {i > 0 && <ChevronRight className="w-4 h-4 text-gray-400 stroke-[2.5]" />}
              <div className="flex items-center gap-1.5">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${step >= s.n ? 'bg-[#003d9b] text-white' : 'bg-gray-200 text-gray-500'}`}>
                  {s.n}
                </span>
                <span className={`text-xs font-bold ${step >= s.n ? 'text-[#003d9b]' : 'text-gray-500'}`}>{s.label}</span>
              </div>
            </React.Fragment>
          ))}
        </section>

        {activeDoctor && (
          <section className="mb-6 bg-white p-4 rounded-2xl border border-gray-150 flex items-center gap-4 shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-[#dfe8ff] text-[#003d9b] flex items-center justify-center font-bold">
              {activeDoctor.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-950 text-sm">{activeDoctor.name}</h3>
              <p className="text-xs text-[#003d9b] font-bold uppercase">
                {activeDoctor.specialty} · BDT {activeDoctor.consultation_fee.toFixed(0)} · ★ {activeDoctor.rating.toFixed(1)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedDoctorId(null);
                navigate('/patient/search');
              }}
              className="text-xs font-bold text-gray-400 hover:text-gray-900 underline"
            >
              Change
            </button>
          </section>
        )}

        <main className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-1">
                  <Calendar className="w-5 h-5 text-[#003d9b]" /> Select date
                </h2>
                <p className="text-xs text-gray-400 mb-4">Dates based on the doctor&apos;s registered weekly schedule.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {dateOptions.map((d) => (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDateIso(d.iso)}
                      className={`p-4 rounded-xl border text-center transition-all ${
                        selectedDateIso === d.iso
                          ? 'border-2 border-[#003d9b] bg-[#dfe8ff]/20 text-[#003d9b]'
                          : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                      }`}
                    >
                      <p className="font-extrabold text-sm">{d.label}</p>
                      <p className="text-[10px] font-semibold opacity-80">{d.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-1">
                  <Clock className="w-5 h-5 text-[#003d9b]" /> Select time slot
                </h2>
                <p className="text-xs text-gray-400 mb-4">Available 30-minute slots from the doctor&apos;s schedule (Bangladesh time).</p>
                {slotsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-gray-500 py-8 justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" /> Loading available slots...
                  </div>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-gray-500 py-6 text-center bg-gray-50 rounded-xl border border-dashed">
                    No slots available on this date. The doctor may be off or fully booked — try another day.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {slots.map((slot) => (
                      <button
                        key={`${slot.start_time}-${slot.end_time}`}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-xl border text-center text-xs font-bold transition-all ${
                          selectedSlot?.start_time === slot.start_time
                            ? 'border-2 border-[#003d9b] bg-[#dfe8ff]/20 text-[#003d9b]'
                            : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                        }`}
                      >
                        {slot.formatted ?? slot.start_time.slice(0, 5)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">Reason for visit</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50/50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#003d9b]"
                >
                  <option value="Symptomatic consultation">Symptomatic consultation and diagnosis</option>
                  <option value="Routine check-up">Routine specialist check-up</option>
                  <option value="Prescription renewal">Prescription refill / medical review</option>
                  <option value="Preventive health">Preventive healthcare</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-1">Describe your symptoms</label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe symptoms, duration, and any current medications..."
                  className="w-full p-4 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-[#003d9b] focus:outline-none min-h-[140px] resize-none"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-1.5">
                <FileText className="w-5 h-5 text-[#003d9b]" /> Confirm booking
              </h2>
              <div className="p-5 bg-gray-50 rounded-xl border space-y-3 text-xs font-semibold">
                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-400">Doctor</span>
                  <span className="text-gray-900 font-bold">{activeDoctor?.name}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-400">Date</span>
                  <span className="text-gray-900 font-bold">{selectedDateLabel?.label} ({selectedDateIso})</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-400">Time</span>
                  <span className="text-[#003d9b] font-bold">{selectedSlot?.formatted ?? selectedSlot?.start_time?.slice(0, 5)}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                  <span className="text-gray-400">Reason</span>
                  <span className="text-gray-900 font-bold">{reason}</span>
                </div>
                <div className="flex justify-between text-xs font-extrabold pt-2">
                  <span>Consultation fee</span>
                  <span>BDT {activeDoctor?.consultation_fee.toFixed(0)}</span>
                </div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-3">
                <input
                  type="checkbox"
                  id="consent"
                  checked={hipaaConsent}
                  onChange={(e) => setHipaaConsent(e.target.checked)}
                  className="mt-1 accent-emerald-600 h-4 w-4"
                />
                <label htmlFor="consent" className="text-xs text-emerald-800 leading-relaxed font-semibold cursor-pointer">
                  I consent to telehealth consultation and confirm the information provided is accurate.
                </label>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center border-t pt-6 mt-8">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="text-xs font-bold text-gray-500 px-4 py-2 hover:bg-gray-100 rounded-xl">
                Back
              </button>
            ) : (
              <button type="button" onClick={() => navigate('/patient/search')} className="text-xs font-bold text-gray-500 px-4 py-2 hover:bg-gray-100 rounded-xl">
                Cancel
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && !selectedSlot) {
                    addToast('Please select a time slot.', 'info');
                    return;
                  }
                  setStep(step + 1);
                }}
                className="bg-[#003d9b] hover:bg-[#0052cc] text-white px-6 py-3 rounded-xl text-xs font-bold shadow-md"
              >
                Continue
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitBooking}
                disabled={!hipaaConsent || submitting}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 rounded-xl text-xs font-extrabold shadow-md disabled:opacity-40 flex items-center gap-1.5"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            )}
          </div>
        </main>
      </div>

      {paymentModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-black/50" onClick={handleCancelPayment} aria-label="Close payment dialog" />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-gray-100">
            <button
              type="button"
              onClick={handleCancelPayment}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <span className="p-2 bg-[#003d9b]/10 text-[#003d9b] rounded-xl">
                <CreditCard className="w-5 h-5" />
              </span>
              <h3 className="font-bold text-lg text-gray-900">Complete Payment</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-6">
              Consultation Fee: <strong>BDT {consultationFee.toFixed(0)} BDT</strong> — You will be redirected to SSLCommerz to complete payment via bKash, Nagad, or Card.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCancelPayment}
                disabled={paymentLoading}
                className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProceedToPayment}
                disabled={paymentLoading}
                className="flex-1 py-3 bg-[#003d9b] text-white rounded-xl text-sm font-bold hover:bg-[#0052cc] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {paymentLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {paymentLoading ? 'Redirecting...' : 'Proceed to Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

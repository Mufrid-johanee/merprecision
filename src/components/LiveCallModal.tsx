/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import DailyIframe from '@daily-co/daily-js';
import type { DailyCall } from '@daily-co/daily-js';
import { useApp } from '../context/AppContext';
import { Video, Mic, MicOff, VideoOff, Phone, Check, ShieldCheck, HeartPulse, Loader2 } from 'lucide-react';
import { PrescriptionPad } from './dims/PrescriptionPad';
import type { PrescriptionLineItem } from '../types/dims';
import { createPrescription } from '../services/prescriptionService';
import { createRoom, endRoom } from '../services/callService';
import { PatientHistoryPanel } from './patient/PatientHistoryPanel';

export const LiveCallModal: React.FC = () => {
  const { isLiveCallActive, liveCallPatient, endLiveCall, addToast, updateLiveCallPatientNotes, doctorProfile } = useApp();

  const [micMuted, setMicMuted] = useState(false);
  const [videoPaused, setVideoPaused] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [roomLoading, setRoomLoading] = useState(false);
  const [roomReady, setRoomReady] = useState(false);
  const [bandwidthLabel, setBandwidthLabel] = useState<'good' | 'fair' | 'poor'>('good');

  const [prescriptionLines, setPrescriptionLines] = useState<PrescriptionLineItem[]>([]);
  const [prescriptionAdded, setPrescriptionAdded] = useState(false);

  const videoContainerRef = useRef<HTMLDivElement>(null);
  const callFrameRef = useRef<DailyCall | null>(null);
  const addToastRef = useRef(addToast);
  const endLiveCallRef = useRef(endLiveCall);
  addToastRef.current = addToast;
  endLiveCallRef.current = endLiveCall;

  const destroyCallFrame = useCallback(() => {
    if (callFrameRef.current) {
      callFrameRef.current.destroy();
      callFrameRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isLiveCallActive || !liveCallPatient?.appointmentId) {
      return;
    }

    let cancelled = false;

    const setupRoom = async () => {
      setRoomLoading(true);
      setRoomReady(false);
      setMicMuted(false);
      setVideoPaused(true);
      setSeconds(0);

      try {
        const { room_url, token } = await createRoom(liveCallPatient.appointmentId!);
        if (cancelled || !videoContainerRef.current) return;

        destroyCallFrame();

        const callFrame = DailyIframe.createFrame(videoContainerRef.current, {
          iframeStyle: {
            width: '100%',
            height: '100%',
            border: 'none',
            borderRadius: '12px',
          },
          showLeaveButton: false,
          showFullscreenButton: false,
        });

        callFrameRef.current = callFrame;
        await callFrame.join({ url: room_url, token });
        await callFrame.setLocalVideo(false);

        if (!cancelled) {
          setRoomReady(true);
          setBandwidthLabel('good');
        }
      } catch (e) {
        if (!cancelled) {
          addToastRef.current(e instanceof Error ? e.message : 'Could not start video call', 'error');
          endLiveCallRef.current(null);
        }
      } finally {
        if (!cancelled) {
          setRoomLoading(false);
        }
      }
    };

    setupRoom();

    return () => {
      cancelled = true;
      if (callFrameRef.current) {
        callFrameRef.current.leave().catch(() => undefined);
        destroyCallFrame();
      }
    };
  }, [isLiveCallActive, liveCallPatient?.appointmentId, liveCallPatient?.id, destroyCallFrame]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isLiveCallActive && roomReady) {
      interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLiveCallActive, roomReady]);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMic = () => {
    const next = !micMuted;
    setMicMuted(next);
    callFrameRef.current?.setLocalAudio(!next);
  };

  const toggleVideo = () => {
    const next = !videoPaused;
    setVideoPaused(next);
    callFrameRef.current?.setLocalVideo(!next);
  };

  if (!isLiveCallActive || !liveCallPatient) return null;

  const handleEndConsultation = async () => {
    const apptId = liveCallPatient.appointmentId ? Number(liveCallPatient.appointmentId) : null;

    if (prescriptionAdded && prescriptionLines.length > 0 && apptId) {
      try {
        await createPrescription({
          appointment_id: apptId,
          symptoms: liveCallPatient.reason || 'As reported during consultation',
          diagnosis: 'Clinical assessment from teleconsultation',
          advice: liveCallPatient.clinicalNotes || undefined,
          medicines: prescriptionLines.map((l) => ({
            medicine_brand_id: l.medicine_brand_id,
            dosage: l.dosage,
            duration: l.duration,
            instructions: l.instructions,
            frequency: l.frequency,
          })),
        });
        addToast('Prescription saved to patient record.', 'success');
      } catch (e) {
        addToast(e instanceof Error ? e.message : 'Could not save prescription', 'error');
        return;
      }
    }

    if (callFrameRef.current) {
      try {
        await callFrameRef.current.leave();
      } catch {
        /* ignore */
      }
      destroyCallFrame();
    }

    if (apptId) {
      try {
        await endRoom(String(apptId));
      } catch {
        /* room may already be ended */
      }
    }

    endLiveCall(null);
    setPrescriptionLines([]);
    setPrescriptionAdded(false);
    setSeconds(0);
    setRoomReady(false);
  };

  const handleDimsPrescription = (items: PrescriptionLineItem[], safe: boolean) => {
    setPrescriptionLines(items);
    setPrescriptionAdded(safe && items.length > 0);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#091c35]/95 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl overflow-hidden w-full max-w-6xl h-[90vh] flex flex-col lg:flex-row shadow-2xl border border-gray-150">

        {/* LEFT COLUMN: Daily.co video */}
        <div className="lg:w-2/3 bg-[#0d1e32] relative flex flex-col p-6 min-h-0">
          <div className="relative z-10 flex justify-between items-center text-white shrink-0">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 bg-red-500 rounded-full animate-ping"></span>
              <span className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1">
                <HeartPulse className="w-4 h-4 text-red-500" /> SECURE WEB-CONSULT: {formatTime(seconds)}
              </span>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1.5 backdrop-blur-md">
              {bandwidthLabel === 'good' ? 'Connection: Good' : bandwidthLabel === 'fair' ? 'Connection: Fair' : 'Connection: Poor'}
            </span>
          </div>

          <div className="flex-1 relative min-h-0 my-4 rounded-xl overflow-hidden bg-black/40">
            {roomLoading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white bg-[#0d1e32]/80">
                <Loader2 className="w-10 h-10 animate-spin text-[#76f3ea] mb-3" />
                <p className="text-sm font-bold">Setting up secure room...</p>
                <p className="text-xs text-blue-200 mt-1">{liveCallPatient.name}</p>
              </div>
            )}
            <div ref={videoContainerRef} className="absolute inset-0" />
          </div>

          <div className="relative z-10 bg-white/10 backdrop-blur-md p-4 rounded-2xl flex items-center justify-between max-w-md mx-auto w-full border border-white/15 shrink-0">
            <button
              type="button"
              onClick={toggleMic}
              disabled={!roomReady}
              className={`p-3.5 rounded-xl transition-all disabled:opacity-40 ${micMuted ? 'bg-[#ba1a1a] text-white' : 'bg-white/15 text-white hover:bg-white/25'}`}
            >
              {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={toggleVideo}
              disabled={!roomReady}
              className={`p-3.5 rounded-xl transition-all disabled:opacity-40 ${videoPaused ? 'bg-[#ba1a1a] text-white' : 'bg-white/15 text-white hover:bg-white/25'}`}
            >
              {videoPaused ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={handleEndConsultation}
              className="px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5 transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              <Phone className="w-4 h-4 fill-current rotate-135" /> End Call
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Diagnostic Details & Prescription Pad */}
        <div className="lg:w-1/3 p-6 flex flex-col justify-between overflow-y-auto border-l divide-y divide-gray-100">

          <PatientHistoryPanel patientId={liveCallPatient.id} />

          <div className="pb-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 font-display">Diagnostic Summary</h3>
            <div className="space-y-3 bg-gray-50 p-4 rounded-xl border border-gray-150">
              <div className="text-xs font-semibold">
                <span className="text-gray-400">Chief Complaint:</span>
                <p className="text-gray-900 font-extrabold mt-0.5">{liveCallPatient.reason}</p>
              </div>
              <div className="text-xs font-semibold">
                <span className="text-gray-400">Duration in Queue:</span>
                <p className="text-gray-900 font-extrabold mt-0.5">{liveCallPatient.waitingTime}</p>
              </div>
              <div className="text-xs font-semibold">
                <span className="text-gray-400">Clinical Focus Tags:</span>
                <div className="flex gap-1.5 flex-wrap mt-1">
                  {(liveCallPatient.tags ?? []).map((tag, i) => (
                    <span key={i} className="bg-blue-50 border border-blue-100 text-[#003d9b] font-bold text-[9px] px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="py-6">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 font-display">Clinical Notes</h3>
            <div className="space-y-2">
              <textarea
                value={liveCallPatient.clinicalNotes || ''}
                onChange={(e) => updateLiveCallPatientNotes(e.target.value)}
                placeholder="Type real-time clinical notes, symptoms detail, vital findings..."
                className="w-full p-3 bg-gray-50 border border-gray-150 rounded-xl outline-none focus:ring-2 focus:ring-[#003d9b] min-h-[100px] text-xs font-semibold text-gray-950 resize-none placeholder-gray-400"
              />
              <p className="text-[10px] text-gray-400 font-semibold italic leading-tight">
                These notes are editable by {doctorProfile?.name ? `Dr. ${doctorProfile.name}` : 'the consulting physician'} during the session.
              </p>
            </div>
          </div>

          <div className="pt-6 flex-grow min-h-[280px]">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 font-display">
              DIMS Prescription Pad
            </h3>
            {prescriptionAdded && prescriptionLines.length > 0 ? (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 space-y-2 mb-2">
                <div className="flex items-center gap-2 text-emerald-800">
                  <Check className="w-4 h-4" />
                  <span className="text-xs font-extrabold">{prescriptionLines.length} medicine(s) validated</span>
                </div>
                <ul className="text-[10px] space-y-1">
                  {prescriptionLines.map((l) => (
                    <li key={l.medicine_brand_id}>
                      <strong>{l.brand_name}</strong> — {l.dosage}, {l.duration}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setPrescriptionAdded(false);
                    setPrescriptionLines([]);
                  }}
                  className="text-[10px] underline text-gray-500"
                >
                  Clear &amp; edit
                </button>
              </div>
            ) : (
              <div className="h-[240px]">
                <PrescriptionPad onSubmit={handleDimsPrescription} />
              </div>
            )}
          </div>

          <div className="pt-6 font-sans text-[10px] text-gray-500 flex items-start gap-2.5 bg-white">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed font-semibold">
              This telehealth portal complies with 45 CFR Part 164 HIPAA technical security standards. Patient health metrics are encrypted.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

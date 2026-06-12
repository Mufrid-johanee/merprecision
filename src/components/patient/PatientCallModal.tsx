/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import DailyIframe from '@daily-co/daily-js';
import type { DailyCall } from '@daily-co/daily-js';
import { Video, Mic, MicOff, VideoOff, Phone, ShieldCheck, HeartPulse, Loader2 } from 'lucide-react';
import { joinRoom } from '../../services/callService';

type Props = {
  open: boolean;
  appointmentId: string;
  doctorName: string;
  onClose: () => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
};

export const PatientCallModal: React.FC<Props> = ({
  open,
  appointmentId,
  doctorName,
  onClose,
  onToast,
}) => {
  const [micMuted, setMicMuted] = useState(false);
  const [videoPaused, setVideoPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [roomLoading, setRoomLoading] = useState(false);
  const [roomReady, setRoomReady] = useState(false);

  const videoContainerRef = useRef<HTMLDivElement>(null);
  const callFrameRef = useRef<DailyCall | null>(null);
  const onToastRef = useRef(onToast);
  const onCloseRef = useRef(onClose);
  onToastRef.current = onToast;
  onCloseRef.current = onClose;

  const destroyCallFrame = useCallback(() => {
    if (callFrameRef.current) {
      callFrameRef.current.destroy();
      callFrameRef.current = null;
    }
  }, []);

  const handleClose = useCallback(async () => {
    if (callFrameRef.current) {
      try {
        await callFrameRef.current.leave();
      } catch {
        /* ignore */
      }
      destroyCallFrame();
    }
    setRoomReady(false);
    setSeconds(0);
    onClose();
  }, [destroyCallFrame, onClose]);

  useEffect(() => {
    if (!open || !appointmentId) return;

    let cancelled = false;

    const setupRoom = async () => {
      setRoomLoading(true);
      setRoomReady(false);
      setMicMuted(false);
      setVideoPaused(false);
      setSeconds(0);

      try {
        const { room_url, token } = await joinRoom(appointmentId);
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

        if (!cancelled) {
          setRoomReady(true);
        }
      } catch (e) {
        if (!cancelled) {
          onToastRef.current(e instanceof Error ? e.message : 'Could not join video call', 'error');
          onCloseRef.current();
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
  }, [open, appointmentId, destroyCallFrame]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (open && roomReady) {
      interval = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [open, roomReady]);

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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#091c35]/95 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0d1e32] rounded-3xl overflow-hidden w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl border border-white/10">
        <div className="relative z-10 flex justify-between items-center text-white p-6 shrink-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 bg-red-500 rounded-full animate-ping"></span>
            <span className="text-xs font-bold font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-1">
              <HeartPulse className="w-4 h-4 text-red-500" /> CONSULTATION: {formatTime(seconds)}
            </span>
          </div>
          <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> {doctorName}
          </span>
        </div>

        <div className="flex-1 relative min-h-0 mx-6 rounded-xl overflow-hidden bg-black/40">
          {roomLoading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white bg-[#0d1e32]/80">
              <Loader2 className="w-10 h-10 animate-spin text-[#76f3ea] mb-3" />
              <p className="text-sm font-bold">Joining secure room...</p>
              <p className="text-xs text-blue-200 mt-1">Dr. {doctorName}</p>
            </div>
          )}
          <div ref={videoContainerRef} className="absolute inset-0" />
        </div>

        <div className="p-6 shrink-0">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl flex items-center justify-center gap-4 max-w-md mx-auto border border-white/15">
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
              onClick={handleClose}
              className="px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5 transition-all shadow-lg"
            >
              <Phone className="w-4 h-4 fill-current rotate-135" /> Leave Call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

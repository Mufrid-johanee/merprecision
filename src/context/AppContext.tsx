/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Doctor, Appointment, Prescription, MedicalReport, WaitingQueuePatient, UrgentMessage, VitalLog, VitalHistoryItem, AppNotification } from '../types';
import { getEcho, disconnectEcho } from '../lib/echo';
import { tokenStorage, setForbiddenHandler } from '../lib/api';
import * as authService from '../services/authService';
import { roleStorage, userStorage, type UserRole, logout as authLogout } from '../services/authService';
import type { PatientProfile } from '../services/patientProfileService';
import type { DoctorProfile } from '../services/doctorProfileService';
import { mapApiPrescription } from '../lib/mappers';
import * as doctorService from '../services/doctorService';
import * as appointmentService from '../services/appointmentService';
import * as patientService from '../services/patientService';
import * as patientProfileService from '../services/patientProfileService';
import * as doctorProfileService from '../services/doctorProfileService';
import * as cartService from '../services/cartService';
import * as healthRecordService from '../services/healthRecordService';
import type { Cart } from '../services/cartService';

export type ProfileGate = 'none' | 'role-selection' | 'patient-profile' | 'doctor-profile' | 'doctor-pending';

interface AppContextType {
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  patientTab: 'landing' | 'search' | 'dashboard' | 'booking' | 'medicines' | 'orders' | 'admin';
  setPatientTab: (tab: 'landing' | 'search' | 'dashboard' | 'booking' | 'medicines' | 'orders' | 'admin') => void;
  doctorTab: 'dashboard' | 'appointments' | 'records' | 'messages' | 'settings';
  setDoctorTab: (tab: 'dashboard' | 'appointments' | 'records' | 'messages' | 'settings') => void;
  profileGate: ProfileGate;
  setProfileGate: (gate: ProfileGate) => void;
  refreshProfileGate: () => Promise<void>;
  selectedDoctorId: string | null;
  setSelectedDoctorId: (id: string | null) => void;
  doctors: Doctor[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  reports: MedicalReport[];
  queue: WaitingQueuePatient[];
  urgentMessages: UrgentMessage[];
  vitals: VitalLog;
  vitalsHistory: VitalHistoryItem[];
  isLiveCallActive: boolean;
  liveCallPatient: WaitingQueuePatient | null;
  admitPatient: (patientId: string) => void;
  endLiveCall: (newPrescription?: { name: string; dosage: string } | null) => void;
  updatePatientNotes: (patientId: string, notes: string) => void;
  updateLiveCallPatientNotes: (notes: string) => void;
  addAppointment: (payload: {
    doctorId: string;
    date: string;
    start_time: string;
    end_time: string;
    reason: string;
    symptoms: string;
    payment_gateway?: 'bkash' | 'nagad';
  }) => Promise<void>;
  bookAppointment: (payload: {
    doctorId: string;
    date: string;
    start_time: string;
    end_time: string;
    reason: string;
    symptoms: string;
    payment_gateway?: 'bkash' | 'nagad';
  }) => Promise<void>;
  cancelAppointment: (id: string) => void | Promise<void>;
  refillPrescription: (id: string) => void;
  updateVitals: (heartRate: number, glucose: number, sleep: number) => void;
  addToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  isAuthenticated: boolean;
  sessionReady: boolean;
  refreshFromApi: () => Promise<void>;
  openAuth: () => void;
  needsRoleSelection: boolean;
  setNeedsRoleSelection: (v: boolean) => void;
  completeAuthFlow: (auth: import('../services/authService').AuthUser, options?: { silent?: boolean }) => Promise<void>;
  applyLoginSession: (auth: import('../services/authService').AuthUser) => Promise<void>;
  onRoleSelected: (role: UserRole, auth: import('../services/authService').AuthUser) => Promise<void>;
  signOut: () => Promise<void>;
  cart: Cart | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  authUser: { id: number; email?: string; name?: string; role: UserRole; google_avatar?: string | null; google_name?: string | null } | null;
  patientProfile: PatientProfile | null;
  doctorProfile: DoctorProfile | null;
  reloadSession: () => Promise<void>;
  refreshDoctors: (filters?: { is_online?: boolean }) => Promise<Doctor[]>;
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

async function resolveProfileGate(role: UserRole): Promise<ProfileGate> {
  if (!tokenStorage.get()) return 'none';
  if (role === 'pending' as UserRole) return 'role-selection';
  if (role === 'patient') {
    try {
      const { profile_completed } = await patientProfileService.fetchPatientProfile();
      return profile_completed ? 'none' : 'patient-profile';
    } catch {
      return 'patient-profile';
    }
  }
  if (role === 'doctor') {
    try {
      const { has_profile, status } = await doctorProfileService.fetchDoctorProfile();
      if (!has_profile) return 'doctor-profile';
      if (status === 'approved') return 'none';
      return 'doctor-pending';
    } catch {
      return 'doctor-profile';
    }
  }
  return 'none';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const hasStoredToken = typeof window !== 'undefined' && !!tokenStorage.get();
  const [sessionReady, setSessionReady] = useState(!hasStoredToken);
  const [userRole, setUserRole] = useState<UserRole>('pending');
  const [patientTab, setPatientTab] = useState<'landing' | 'search' | 'dashboard' | 'booking' | 'medicines' | 'orders' | 'admin'>('landing');
  const [doctorTab, setDoctorTab] = useState<'dashboard' | 'appointments' | 'records' | 'messages' | 'settings'>('dashboard');
  const [profileGate, setProfileGate] = useState<ProfileGate>('none');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [needsRoleSelection, setNeedsRoleSelection] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [reports] = useState<MedicalReport[]>([]);
  const [queue, setQueue] = useState<WaitingQueuePatient[]>([]);
  const [urgentMessages, setUrgentMessages] = useState<UrgentMessage[]>([]);
  const [vitals, setVitals] = useState<VitalLog>({ heartRate: 0, glucose: 0, bloodPressure: '—', sleep: 0 });
  const [vitalsHistory, setVitalsHistory] = useState<VitalHistoryItem[]>([]);
  const [isLiveCallActive, setIsLiveCallActive] = useState(false);
  const [liveCallPatient, setLiveCallPatient] = useState<WaitingQueuePatient | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{ id: number; email?: string; name?: string; role: UserRole } | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  const pushNotification = useCallback((title: string, message: string) => {
    const time = new Date().toLocaleString();
    setNotifications((prev) =>
      [{ id: `${Date.now()}-${Math.random()}`, title, message, time, read: false }, ...prev].slice(0, 20)
    );
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const refreshCart = useCallback(async () => {
    if (!tokenStorage.get()) {
      setCart(null);
      return;
    }
    try {
      setCart(await cartService.fetchCart());
    } catch {
      setCart(null);
    }
  }, []);

  const addToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    setForbiddenHandler(() => {
      console.log('[AUTH] Role mismatch — redirecting to role selection');
      void (async () => {
        roleStorage.clear();
        if (!tokenStorage.get()) {
          navigate('/login', { replace: true });
          return;
        }
        try {
          const session = await authService.fetchSession();
          setAuthUser(session.user);
          setIsAuthenticated(true);
          setUserRole('pending');
          setNeedsRoleSelection(true);
          setProfileGate('role-selection');
          navigate('/role-selection', { replace: true });
        } catch {
          tokenStorage.clear();
          roleStorage.clear();
          userStorage.clear();
          setIsAuthenticated(false);
          setAuthUser(null);
          setUserRole('pending');
          setNeedsRoleSelection(false);
          navigate('/login', { replace: true });
        }
      })();
    });
    return () => setForbiddenHandler(null);
  }, [navigate]);

  const refreshProfileGate = useCallback(async () => {
    if (!tokenStorage.get()) {
      setProfileGate('none');
      return;
    }
    const role = authUser?.role ?? userRole;
    if (role === 'pending' || needsRoleSelection) {
      setProfileGate('role-selection');
      return;
    }
    setProfileGate(await resolveProfileGate(role));
  }, [userRole, authUser?.role, needsRoleSelection]);

  const reloadSession = useCallback(async () => {
    if (!tokenStorage.get()) {
      setAuthUser(null);
      setPatientProfile(null);
      setDoctorProfile(null);
      setAppointments([]);
      setPrescriptions([]);
      setQueue([]);
      return;
    }

    setAuthUser(userStorage.get());

    const role = authUser?.role ?? userRole;
    if (role === 'pending') return;

    if (role === 'patient') {
      try {
        const dash = await patientService.fetchPatientDashboard();
        setPatientProfile(dash.patient);
        setAppointments(dash.recent_appointments ?? []);
      } catch {
        try {
          const { profile } = await patientProfileService.fetchPatientProfile();
          setPatientProfile(profile);
        } catch {
          setPatientProfile(null);
        }
      }
      try {
        const rxList = await patientProfileService.fetchPatientPrescriptions();
        setPrescriptions(rxList.map(mapApiPrescription));
      } catch {
        setPrescriptions([]);
      }
      try {
        const history = await healthRecordService.fetchVitalsHistory();
        if (history.length > 0) {
          const latest = history[0];
          setVitals({
            heartRate: latest.heart_rate ?? 0,
            glucose: latest.glucose_level ?? 0,
            bloodPressure: latest.blood_pressure ?? '—',
            sleep: 0,
          });
          setVitalsHistory(
            [...history]
              .slice(0, 8)
              .reverse()
              .map((entry) => ({
                time: entry.logged_at?.slice(11, 16) ?? '',
                heartRate: entry.heart_rate ?? 0,
                glucose: entry.glucose_level ?? 0,
                sleep: 0,
              }))
          );
        }
      } catch {
        /* vitals optional */
      }
    }

    if (role === 'doctor') {
      try {
        const { profile } = await doctorProfileService.fetchDoctorProfile();
        setDoctorProfile(profile);
      } catch {
        setDoctorProfile(null);
      }
      try {
        const queueData = await doctorProfileService.fetchDoctorQueue();
        setQueue(
          queueData.map((e) => ({
            id: String(e.patient_id),
            name: e.patient_name,
            avatar: '',
            waitingTime: e.start_time?.slice(0, 5) ?? '',
            reason: e.reason,
            tags: [],
            clinicalNotes: '',
            appointmentId: String(e.appointment_id ?? e.id),
          }))
        );
      } catch {
        setQueue([]);
      }
    }
  }, [userRole, authUser?.role]);

  const refreshDoctors = useCallback(async (filters?: { is_online?: boolean }) => {
    const list = await doctorService.fetchDoctors(filters);
    setDoctors(list);
    return list;
  }, []);

  const refreshFromApi = useCallback(async () => {
    try {
      await refreshDoctors();
      if (tokenStorage.get()) {
        setIsAuthenticated(true);
        await refreshProfileGate();
        await reloadSession();
      }
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'API unavailable. Start Laravel with serve.bat', 'error');
    }
  }, [refreshProfileGate, reloadSession, refreshDoctors, addToast]);

  useEffect(() => {
    if (!tokenStorage.get()) {
      setSessionReady(true);
      setIsAuthenticated(false);
      setUserRole('pending');
      setNeedsRoleSelection(false);
      refreshDoctors().catch(() => {});
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const session = await authService.fetchSession();
        if (cancelled) return;

        setAuthUser(session.user);
        setIsAuthenticated(true);

        const role = session.user.role as UserRole;
        if (session.needs_role_selection || role === 'pending') {
          setUserRole('pending');
          roleStorage.clear();
          setNeedsRoleSelection(true);
          setProfileGate('role-selection');
          return;
        }

        setUserRole(role);
        setNeedsRoleSelection(false);
        setProfileGate(await resolveProfileGate(role));
        await refreshFromApi();
      } catch {
        if (cancelled) return;
        tokenStorage.clear();
        roleStorage.clear();
        userStorage.clear();
        setIsAuthenticated(false);
        setAuthUser(null);
        setUserRole('pending');
        setNeedsRoleSelection(false);
      } finally {
        if (!cancelled) {
          setSessionReady(true);
          try {
            await refreshDoctors();
          } catch {
            /* public catalog */
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [refreshFromApi, refreshDoctors]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshProfileGate();
      refreshCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, userRole, refreshProfileGate, refreshCart]);

  useEffect(() => {
    if (isAuthenticated && profileGate === 'none') {
      reloadSession();
    }
  }, [isAuthenticated, profileGate, userRole, reloadSession]);

  useEffect(() => {
    if (!isAuthenticated || profileGate !== 'none') return;

    const echo = getEcho();
    if (!echo) return;

    let channelName: string | null = null;

    if (userRole === 'doctor' && doctorProfile?.id) {
      channelName = `doctor.${doctorProfile.id}`;
      echo
        .channel(channelName)
        .listen('.AppointmentBooked', (payload: {
          patient_name?: string;
          date?: string;
          start_time?: string;
          reason?: string;
        }) => {
          const msg = `${payload.patient_name ?? 'A patient'} booked for ${payload.date ?? ''} at ${payload.start_time ?? ''}`;
          pushNotification('New appointment', msg);
          addToast(`New booking: ${payload.patient_name ?? 'Patient'} — ${payload.start_time ?? ''}`, 'info');
          reloadSession();
        });
    } else if (userRole === 'patient' && patientProfile?.id) {
      channelName = `patient.${patientProfile.id}`;
      echo
        .channel(channelName)
        .listen('.AppointmentStatusChanged', (payload: {
          status?: string;
          doctor_name?: string;
          date?: string;
          start_time?: string;
        }) => {
          const statusLabel = payload.status === 'cancelled' ? 'cancelled' : payload.status === 'completed' ? 'completed' : 'updated';
          const msg = `Your appointment with ${payload.doctor_name ?? 'your doctor'} is ${statusLabel}.`;
          pushNotification('Appointment update', msg);
          addToast(msg, payload.status === 'cancelled' ? 'info' : 'success');
          reloadSession();
        });
    }

    return () => {
      if (channelName) {
        echo.leave(channelName);
      }
    };
  }, [isAuthenticated, profileGate, userRole, doctorProfile?.id, patientProfile?.id, pushNotification, reloadSession]);

  const openAuth = useCallback(() => {
    navigate('/login');
  }, [navigate]);

  const completeAuthFlow = useCallback(async (
    auth: import('../services/authService').AuthUser,
    options?: { silent?: boolean }
  ) => {
    const role = auth.user.role as UserRole;
    if (role === 'pending') return;

    setAuthUser(auth.user);
    setUserRole(role);
    roleStorage.set(role);
    setIsAuthenticated(true);
    setNeedsRoleSelection(false);
    setSessionReady(true);

    let gate: ProfileGate = 'none';
    if (auth.needs_profile) {
      gate = role === 'doctor' ? 'doctor-profile' : role === 'patient' ? 'patient-profile' : 'none';
    } else if (role === 'doctor' && auth.doctor_status && auth.doctor_status !== 'approved') {
      gate = 'doctor-pending';
    } else if (auth.profile_complete === false && role !== 'admin') {
      gate = role === 'doctor' ? 'doctor-pending' : 'patient-profile';
    } else if (role !== 'admin') {
      gate = await resolveProfileGate(role);
    }
    setProfileGate(gate);

    if (!options?.silent) {
      addToast('Signed in successfully.', 'success');
    }

    refreshFromApi();
    refreshCart();
    reloadSession();
  }, [addToast, refreshFromApi, refreshCart, reloadSession]);

  const applyLoginSession = useCallback(async (auth: import('../services/authService').AuthUser) => {
    setAuthUser(auth.user);
    setIsAuthenticated(true);
    setSessionReady(true);

    if (auth.needs_role_selection || auth.user.role === 'pending') {
      setUserRole('pending');
      roleStorage.clear();
      setNeedsRoleSelection(true);
      setProfileGate('role-selection');
      return;
    }

    await completeAuthFlow(auth, { silent: true });
  }, [completeAuthFlow]);

  const signOut = async () => {
    try {
      await authLogout();
    } catch {
      /* clear local session even if API fails */
    }
    setIsAuthenticated(false);
    setProfileGate('none');
    setUserRole('pending');
    setPatientTab('landing');
    setDoctorTab('dashboard');
    setSelectedDoctorId(null);
    setIsLiveCallActive(false);
    setLiveCallPatient(null);
    setNeedsRoleSelection(false);
    setCart(null);
    setAuthUser(null);
    setPatientProfile(null);
    setDoctorProfile(null);
    setQueue([]);
    setAppointments([]);
    setPrescriptions([]);
    setNotifications([]);
    disconnectEcho();
    try {
      await refreshDoctors();
    } catch {
      /* ignore */
    }
    addToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  const bookAppointment = async (payload: {
    doctorId: string;
    date: string;
    start_time: string;
    end_time: string;
    reason: string;
    symptoms: string;
    payment_gateway?: 'bkash' | 'nagad';
  }) => {
    const doctor = doctors.find((d) => d.id === payload.doctorId);
    if (!doctor) throw new Error('Doctor not found');
    if (!tokenStorage.get()) {
      addToast('Please sign in to book an appointment.', 'info');
      navigate('/login');
      throw new Error('Not authenticated');
    }
    try {
      const booked = await appointmentService.bookAppointment({
        doctor_id: Number(payload.doctorId),
        date: payload.date,
        start_time: payload.start_time,
        end_time: payload.end_time,
        reason: payload.reason,
        symptoms: payload.symptoms,
        payment_gateway: payload.payment_gateway,
      });
      setAppointments((prev) => [booked, ...prev]);
      addToast(`Successfully booked appointment with ${doctor.name}!`, 'success');
      await reloadSession();
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Booking failed', 'error');
      throw e;
    }
  };

  const addAppointment = bookAppointment;

  const cancelAppointment = async (id: string) => {
    if (!tokenStorage.get()) return;
    try {
      await appointmentService.cancelAppointment(id);
    } catch (e) {
      addToast(e instanceof Error ? e.message : 'Cancel failed', 'error');
      return;
    }
    setAppointments((prev) => prev.map((appt) => (appt.id === id ? { ...appt, status: 'cancelled' as const } : appt)));
    addToast('Appointment has been cancelled.', 'info');
  };

  const refillPrescription = (id: string) => {
    const rx = prescriptions.find((p) => p.id === id);
    addToast(
      rx ? `Order "${rx.medicineName}" from the pharmacy catalog.` : 'Browse medicines to place an order.',
      'info'
    );
    setPatientTab('medicines');
    navigate('/patient/medicines');
  };

  const updateVitals = (heartRate: number, glucose: number, sleep: number) => {
    void (async () => {
      try {
        if (userRole === 'patient' && tokenStorage.get()) {
          await healthRecordService.logVitals({
            heart_rate: heartRate,
            glucose_level: glucose,
            notes: sleep > 0 ? `Sleep: ${sleep} hours` : undefined,
          });
          const history = await healthRecordService.fetchVitalsHistory();
          if (history.length > 0) {
            const latest = history[0];
            setVitals({
              heartRate: latest.heart_rate ?? heartRate,
              glucose: latest.glucose_level ?? glucose,
              bloodPressure: latest.blood_pressure ?? '—',
              sleep,
            });
            setVitalsHistory(
              [...history]
                .slice(0, 8)
                .reverse()
                .map((entry) => ({
                  time: entry.logged_at?.slice(11, 16) ?? '',
                  heartRate: entry.heart_rate ?? 0,
                  glucose: entry.glucose_level ?? 0,
                  sleep: 0,
                }))
            );
          } else {
            setVitals((prev) => ({ ...prev, heartRate, glucose, sleep }));
          }
        } else {
          setVitals((prev) => ({ ...prev, heartRate, glucose, sleep }));
          const dateStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          setVitalsHistory((prev) => [...prev.slice(1), { time: dateStr, heartRate, glucose, sleep }]);
        }
        addToast('Vitals saved.', 'success');
      } catch (err) {
        addToast(err instanceof Error ? err.message : 'Could not save vitals', 'error');
      }
    })();
  };

  const admitPatient = (patientId: string) => {
    const foundPatient = queue.find((p) => p.id === patientId);
    if (foundPatient) {
      setLiveCallPatient(foundPatient);
      setIsLiveCallActive(true);
      setQueue((prev) => prev.filter((p) => p.id !== patientId));
      addToast(`Starting call with ${foundPatient.name}...`, 'info');
    }
  };

  const updatePatientNotes = (patientId: string, notes: string) => {
    setQueue((prev) => prev.map((p) => (p.id === patientId ? { ...p, clinicalNotes: notes } : p)));
  };

  const updateLiveCallPatientNotes = (notes: string) => {
    setLiveCallPatient((prev) => (prev ? { ...prev, clinicalNotes: notes } : null));
  };

  const endLiveCall = async (_newPrescription?: { name: string; dosage: string } | null) => {
    setIsLiveCallActive(false);
    if (liveCallPatient) {
      const apptId = liveCallPatient.appointmentId ? Number(liveCallPatient.appointmentId) : null;
      if (apptId && tokenStorage.get()) {
        try {
          await appointmentService.completeAppointment(apptId, liveCallPatient.clinicalNotes ?? '');
        } catch {
          /* completion may fail if already done */
        }
      }
      addToast(`Consultation with ${liveCallPatient.name} ended.`, 'success');
      await reloadSession();
    }
    setLiveCallPatient(null);
  };

  return (
    <AppContext.Provider
      value={{
        userRole,
        setUserRole,
        patientTab,
        setPatientTab,
        doctorTab,
        setDoctorTab,
        profileGate,
        setProfileGate,
        refreshProfileGate,
        selectedDoctorId,
        setSelectedDoctorId,
        doctors,
        appointments,
        prescriptions,
        reports,
        queue,
        urgentMessages,
        vitals,
        vitalsHistory,
        isLiveCallActive,
        liveCallPatient,
        admitPatient,
        endLiveCall,
        updatePatientNotes,
        updateLiveCallPatientNotes,
        addAppointment,
        bookAppointment,
        cancelAppointment,
        refillPrescription,
        updateVitals,
        addToast,
        toast,
        isAuthenticated,
        sessionReady,
        refreshFromApi,
        openAuth,
        needsRoleSelection,
        setNeedsRoleSelection,
        completeAuthFlow,
        applyLoginSession,
        onRoleSelected: async (role: UserRole, auth: import('../services/authService').AuthUser) => {
          await completeAuthFlow({ ...auth, user: { ...auth.user, role } });
        },
        signOut,
        cart,
        cartOpen,
        setCartOpen,
        refreshCart,
        authUser,
        patientProfile,
        doctorProfile,
        reloadSession,
        refreshDoctors,
        notifications,
        unreadNotificationCount,
        markNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

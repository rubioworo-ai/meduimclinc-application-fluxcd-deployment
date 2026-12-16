import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Appointment, AppointmentStatus, Doctor, Specialty, TreatmentRecord } from '../types/hospital';
import {
  fetchAppointments,
  fetchDoctors,
  fetchTreatments,
  createAppointment,
  updateAppointmentStatus,
  recordTreatment,
  resetDemoData,
  subscribeToCrossTab,
  CreateAppointmentPayload,
} from '../services/api';

interface HospitalContextType {
  doctors: Doctor[];
  appointments: Appointment[];
  treatments: TreatmentRecord[];
  isLoading: boolean;
  activeView: 'patient' | 'staff';
  setActiveView: (view: 'patient' | 'staff') => void;
  selectedSpecialty: Specialty | 'all';
  setSelectedSpecialty: (specialty: Specialty | 'all') => void;
  isBookingOpen: boolean;
  setIsBookingOpen: (open: boolean) => void;
  selectedDoctorForBooking: Doctor | null;
  setSelectedDoctorForBooking: (doc: Doctor | null) => void;
  activeTreatmentAppointment: Appointment | null;
  setActiveTreatmentAppointment: (apt: Appointment | null) => void;
  viewingPrescription: { treatment: TreatmentRecord; appointment?: Appointment } | null;
  setViewingPrescription: (data: { treatment: TreatmentRecord; appointment?: Appointment } | null) => void;
  trackedAppointmentId: string | null;
  setTrackedAppointmentId: (id: string | null) => void;
  liveStatusNotice: string | null;
  isConnectedRealtime: boolean;
  bookNewAppointment: (payload: CreateAppointmentPayload) => Promise<Appointment>;
  updateStatus: (id: string, status: AppointmentStatus) => Promise<Appointment>;
  submitTreatment: (payload: Partial<TreatmentRecord>) => Promise<TreatmentRecord>;
  resetClinicDemo: () => Promise<void>;
  refreshData: () => Promise<void>;
}

const HospitalContext = createContext<HospitalContextType | undefined>(undefined);

export function HospitalProvider({ children }: { children: React.ReactNode }) {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatments, setTreatments] = useState<TreatmentRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeView, setActiveView] = useState<'patient' | 'staff'>('patient');
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | 'all'>('all');
  
  const [isBookingOpen, setIsBookingOpen] = useState<boolean>(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<Doctor | null>(null);
  const [activeTreatmentAppointment, setActiveTreatmentAppointment] = useState<Appointment | null>(null);
  const [viewingPrescription, setViewingPrescription] = useState<{ treatment: TreatmentRecord; appointment?: Appointment } | null>(null);
  
  // Tracked appointment for patient view (stored in localStorage)
  const [trackedAppointmentId, setTrackedAppointmentIdState] = useState<string | null>(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('meridian_tracked_apt_id') : null;
  });

  const setTrackedAppointmentId = (id: string | null) => {
    setTrackedAppointmentIdState(id);
    if (typeof window !== 'undefined') {
      if (id) {
        localStorage.setItem('meridian_tracked_apt_id', id);
      } else {
        localStorage.removeItem('meridian_tracked_apt_id');
      }
    }
  };

  const [liveStatusNotice, setLiveStatusNotice] = useState<string | null>(null);
  const [isConnectedRealtime, setIsConnectedRealtime] = useState<boolean>(false);

  const showNotification = useCallback((msg: string) => {
    setLiveStatusNotice(msg);
    const timer = setTimeout(() => {
      setLiveStatusNotice(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [docs, apts, trts] = await Promise.all([
        fetchDoctors(),
        fetchAppointments(),
        fetchTreatments(),
      ]);
      setDoctors(docs);
      setAppointments(apts);
      setTreatments(trts);
    } catch (err) {
      console.error('Error refreshing hospital registry:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load & Server-Sent Events setup
  useEffect(() => {
    refreshData();

    let eventSource: EventSource | null = null;
    let reconnectTimeout: any = null;

    function connectSSE() {
      try {
        eventSource = new EventSource('/api/events');

        eventSource.onopen = () => {
          setIsConnectedRealtime(true);
        };

        eventSource.addEventListener('init', (e: MessageEvent) => {
          try {
            const data = JSON.parse(e.data);
            if (data.payload) {
              setDoctors(data.payload.doctors || []);
              setAppointments(data.payload.appointments || []);
              setTreatments(data.payload.treatments || []);
              setIsLoading(false);
            }
          } catch (err) {
            console.error('Error parsing SSE init payload:', err);
          }
        });

        eventSource.addEventListener('appointment:created', (e: MessageEvent) => {
          try {
            const data = JSON.parse(e.data);
            const newApt: Appointment = data.payload;
            setAppointments((prev) => {
              if (prev.some((a) => a.id === newApt.id)) return prev;
              return [newApt, ...prev];
            });
            showNotification(`New appointment registered: ${newApt.id} · ${newApt.patientName}`);
          } catch (err) {
            console.error('SSE appointment:created error:', err);
          }
        });

        eventSource.addEventListener('appointment:updated', (e: MessageEvent) => {
          try {
            const data = JSON.parse(e.data);
            const updatedApt: Appointment = data.payload;
            setAppointments((prev) =>
              prev.map((a) => (a.id === updatedApt.id ? updatedApt : a))
            );

            // Format clean user friendly status update
            const statusLabel =
              updatedApt.status === 'checked_in'
                ? 'Checked In'
                : updatedApt.status === 'in_consultation'
                ? 'In Consultation / Procedure'
                : updatedApt.status === 'treatment_completed'
                ? 'Treatment Recorded & Discharged'
                : updatedApt.status;
            showNotification(`Appointment ${updatedApt.id} updated: ${statusLabel}`);
          } catch (err) {
            console.error('SSE appointment:updated error:', err);
          }
        });

        eventSource.addEventListener('treatment:recorded', (e: MessageEvent) => {
          try {
            const data = JSON.parse(e.data);
            const newTrt: TreatmentRecord = data.payload;
            setTreatments((prev) => {
              if (prev.some((t) => t.id === newTrt.id)) return prev;
              return [newTrt, ...prev];
            });
            showNotification(`Clinical treatment record completed for ${newTrt.patientName}`);
          } catch (err) {
            console.error('SSE treatment:recorded error:', err);
          }
        });

        eventSource.onerror = () => {
          setIsConnectedRealtime(false);
          eventSource?.close();
          // Attempt reconnection after 3 seconds
          reconnectTimeout = setTimeout(connectSSE, 3000);
        };
      } catch (err) {
        console.error('Failed to initialize SSE:', err);
        reconnectTimeout = setTimeout(connectSSE, 4000);
      }
    }

    connectSSE();

    // Cross-tab broadcast listener for immediate multi-tab sync
    const unsubscribeBroadcast = subscribeToCrossTab((msg) => {
      if (msg.type === 'appointment:created' && msg.data) {
        setAppointments((prev) => {
          if (prev.some((a) => a.id === msg.data.id)) return prev;
          return [msg.data, ...prev];
        });
      } else if (msg.type === 'appointment:updated' && msg.data) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === msg.data.id ? msg.data : a))
        );
      } else if (msg.type === 'treatment:recorded' && msg.data) {
        setTreatments((prev) => {
          if (prev.some((t) => t.id === msg.data.id)) return prev;
          return [msg.data, ...prev];
        });
      } else if (msg.type === 'db:reset') {
        refreshData();
      }
    });

    return () => {
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      eventSource?.close();
      unsubscribeBroadcast();
    };
  }, [refreshData, showNotification]);

  // Actions
  const bookNewAppointment = async (payload: CreateAppointmentPayload): Promise<Appointment> => {
    const result = await createAppointment(payload);
    // Optimistically update
    setAppointments((prev) => {
      if (prev.some((a) => a.id === result.appointment.id)) return prev;
      return [result.appointment, ...prev];
    });
    setTrackedAppointmentId(result.appointment.id);
    return result.appointment;
  };

  const updateStatus = async (id: string, status: AppointmentStatus): Promise<Appointment> => {
    const result = await updateAppointmentStatus(id, status);
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? result.appointment : a))
    );
    return result.appointment;
  };

  const submitTreatment = async (payload: Partial<TreatmentRecord>): Promise<TreatmentRecord> => {
    const result = await recordTreatment(payload);
    setTreatments((prev) => {
      if (prev.some((t) => t.id === result.treatment.id)) return prev;
      return [result.treatment, ...prev];
    });
    setAppointments((prev) =>
      prev.map((a) => (a.id === result.appointment.id ? result.appointment : a))
    );
    return result.treatment;
  };

  const resetClinicDemo = async (): Promise<void> => {
    await resetDemoData();
    await refreshData();
    showNotification('Demo database re-seeded to initial clinic state');
  };

  return (
    <HospitalContext.Provider
      value={{
        doctors,
        appointments,
        treatments,
        isLoading,
        activeView,
        setActiveView,
        selectedSpecialty,
        setSelectedSpecialty,
        isBookingOpen,
        setIsBookingOpen,
        selectedDoctorForBooking,
        setSelectedDoctorForBooking,
        activeTreatmentAppointment,
        setActiveTreatmentAppointment,
        viewingPrescription,
        setViewingPrescription,
        trackedAppointmentId,
        setTrackedAppointmentId,
        liveStatusNotice,
        isConnectedRealtime,
        bookNewAppointment,
        updateStatus,
        submitTreatment,
        resetClinicDemo,
        refreshData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital(): HospitalContextType {
  const context = useContext(HospitalContext);
  if (!context) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return context;
}

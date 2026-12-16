import type { Appointment, AppointmentStatus, Doctor, HospitalDatabase, TreatmentRecord } from '../types/hospital';

const API_BASE = '/api';

// Cross-tab broadcast channel for instant zero-latency multi-tab updates
const broadcast = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('meridian_hospital_sync_channel')
  : null;

export function notifyCrossTab(type: string, data: any) {
  try {
    broadcast?.postMessage({ type, data, timestamp: Date.now() });
  } catch (err) {
    console.warn('BroadcastChannel error:', err);
  }
}

export function subscribeToCrossTab(callback: (msg: { type: string; data: any }) => void) {
  if (!broadcast) return () => {};
  const handler = (event: MessageEvent) => {
    if (event.data) {
      callback(event.data);
    }
  };
  broadcast.addEventListener('message', handler);
  return () => {
    broadcast.removeEventListener('message', handler);
  };
}

export async function fetchDoctors(): Promise<Doctor[]> {
  const res = await fetch(`${API_BASE}/doctors`);
  if (!res.ok) throw new Error('Failed to fetch doctors registry');
  return res.json();
}

export async function fetchAppointments(): Promise<Appointment[]> {
  const res = await fetch(`${API_BASE}/appointments`);
  if (!res.ok) throw new Error('Failed to fetch appointments registry');
  return res.json();
}

export async function fetchTreatments(): Promise<TreatmentRecord[]> {
  const res = await fetch(`${API_BASE}/treatments`);
  if (!res.ok) throw new Error('Failed to fetch treatment records');
  return res.json();
}

export async function fetchTreatmentByAppointmentId(appointmentId: string): Promise<TreatmentRecord | null> {
  const res = await fetch(`${API_BASE}/treatments/${appointmentId}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch treatment record');
  return res.json();
}

export interface CreateAppointmentPayload {
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientAge: number;
  gender: 'female' | 'male' | 'other' | 'prefer_not_to_say';
  doctorId: string;
  appointmentDate: string;
  timeSlot: string;
  reasonForVisit: string;
  allergiesMedicalHistory?: string;
  priority?: 'routine' | 'urgent' | 'priority';
}

export async function createAppointment(payload: CreateAppointmentPayload): Promise<{ success: boolean; appointment: Appointment }> {
  const res = await fetch(`${API_BASE}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Booking failed' }));
    throw new Error(err.error || 'Failed to create appointment');
  }
  const data = await res.json();
  notifyCrossTab('appointment:created', data.appointment);
  return data;
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<{ success: boolean; appointment: Appointment }> {
  const res = await fetch(`${API_BASE}/appointments/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Update failed' }));
    throw new Error(err.error || 'Failed to update appointment status');
  }
  const data = await res.json();
  notifyCrossTab('appointment:updated', data.appointment);
  return data;
}

export async function recordTreatment(payload: Partial<TreatmentRecord>): Promise<{ success: boolean; treatment: TreatmentRecord; appointment: Appointment }> {
  const res = await fetch(`${API_BASE}/treatments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to record treatment' }));
    throw new Error(err.error || 'Failed to record clinical treatment');
  }
  const data = await res.json();
  notifyCrossTab('treatment:recorded', data.treatment);
  notifyCrossTab('appointment:updated', data.appointment);
  return data;
}

export async function resetDemoData(): Promise<void> {
  const res = await fetch(`${API_BASE}/reset-data`, {
    method: 'POST',
  });
  if (!res.ok) throw new Error('Failed to reset demo data');
  notifyCrossTab('db:reset', {});
}

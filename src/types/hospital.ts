export type Specialty = 
  | 'oral_maxillofacial_surgery'
  | 'orthopedic_physical_therapy'
  | 'outpatient_surgical_care';

export type AppointmentStatus = 
  | 'scheduled'
  | 'checked_in'
  | 'in_consultation'
  | 'treatment_completed'
  | 'cancelled';

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialty: Specialty;
  specialtyLabel: string;
  department: string;
  qualifications: string;
  room: string;
  image: string;
  experienceYears: number;
  bio: string;
  rating: number;
  availableDays: string[];
  timeSlots: string[];
}

export interface PrescriptionItem {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface VitalSigns {
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  oxygenSaturation: string;
  respiratoryRate?: string;
}

export interface TreatmentRecord {
  id: string;
  appointmentId: string;
  doctorId: string;
  doctorName: string;
  patientName: string;
  patientAge: number;
  chiefComplaint: string;
  vitalSigns: VitalSigns;
  clinicalObservations: string;
  diagnosis: string;
  diagnosisCode?: string;
  procedurePerformed: string;
  prescriptions: PrescriptionItem[];
  followUpRecommendations: string;
  followUpDate?: string;
  recordedAt: string;
  discharged: boolean;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  patientAge: number;
  gender: 'female' | 'male' | 'other' | 'prefer_not_to_say';
  department: string;
  specialty: Specialty;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  timeSlot: string;
  reasonForVisit: string;
  allergiesMedicalHistory: string;
  priority: 'routine' | 'urgent' | 'priority';
  status: AppointmentStatus;
  checkInTime?: string;
  consultationStartTime?: string;
  completedTime?: string;
  treatmentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HospitalDatabase {
  doctors: Doctor[];
  appointments: Appointment[];
  treatments: TreatmentRecord[];
  lastUpdated: string;
}

export interface RealtimeEvent {
  type: 'init' | 'appointment:created' | 'appointment:updated' | 'appointment:cancelled' | 'treatment:recorded';
  payload?: any;
  timestamp: string;
}

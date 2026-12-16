import express from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { HospitalDatabase, Appointment, Doctor, TreatmentRecord } from './src/types/hospital';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'hospital_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed data
const initialDoctors: Doctor[] = [
  {
    id: 'doc-dental-chen',
    name: 'Dr. Arthur Chen, DDS, MD',
    title: 'Chief Oral & Maxillofacial Surgeon',
    specialty: 'oral_maxillofacial_surgery',
    specialtyLabel: 'Dental & Maxillofacial Surgery',
    department: 'Oral Surgery & Advanced Implantology',
    qualifications: 'Harvard School of Dental Medicine · Johns Hopkins OMFS Residency',
    room: 'Dental Surgical Suite 3B',
    image: '/src/assets/images/specialist_doctor_dentist_1792618732298.jpg',
    experienceYears: 16,
    bio: 'Specializing in complex surgical extractions, bone grafting, dental implants, corrective jaw reconstruction, and facial trauma rehabilitation.',
    rating: 4.95,
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timeSlots: ['09:00 AM', '10:00 AM', '11:15 AM', '01:30 PM', '02:45 PM', '04:00 PM'],
  },
  {
    id: 'doc-ortho-jenkins',
    name: 'Dr. Sarah Jenkins, MD, FAAOS',
    title: 'Senior Outpatient Orthopedic Surgeon',
    specialty: 'outpatient_surgical_care',
    specialtyLabel: 'Advanced Outpatient Surgery',
    department: 'Orthopedic & Reconstructive Surgery',
    qualifications: 'Stanford Medicine · Hospital for Special Surgery Fellowship',
    room: 'Operating Suite 1A',
    image: '/src/assets/images/specialist_doctor_surgeon_1792618731460.jpg',
    experienceYears: 18,
    bio: 'Board-certified surgical authority in minimally invasive arthroscopy, sports trauma, rotator cuff repair, and same-day joint preservation procedures.',
    rating: 4.98,
    availableDays: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
    timeSlots: ['08:30 AM', '09:45 AM', '11:00 AM', '01:15 PM', '02:30 PM', '03:45 PM'],
  },
  {
    id: 'doc-therapy-vance',
    name: 'Dr. David Vance, DPT, OCS',
    title: 'Lead Physical Rehabilitation Specialist',
    specialty: 'orthopedic_physical_therapy',
    specialtyLabel: 'Orthopedic & Physical Therapy',
    department: 'Kinetic Rehabilitation & Sports Therapy',
    qualifications: 'Northwestern University DPT · Orthopaedic Clinical Specialist (OCS)',
    room: 'Therapy Pavilion 2C',
    image: '/src/assets/images/specialist_doctor_therapist_1792618732799.jpg',
    experienceYears: 12,
    bio: 'Expert in post-surgical biomechanical rehabilitation, kinetic gait restoration, targeted spinal decompression, and chronic musculoskeletal recovery.',
    rating: 4.92,
    availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
    timeSlots: ['09:15 AM', '10:30 AM', '11:45 AM', '02:00 PM', '03:15 PM', '04:30 PM'],
  },
];

const todayStr = new Date().toISOString().split('T')[0];

const initialTreatments: TreatmentRecord[] = [
  {
    id: 'TRT-1029',
    appointmentId: 'APT-7412',
    doctorId: 'doc-dental-chen',
    doctorName: 'Dr. Arthur Chen, DDS, MD',
    patientName: 'Eleanor Vance',
    patientAge: 38,
    chiefComplaint: 'Severe localized pain on lower right quadrant (tooth #30) with recurrent pericoronitis and chewing tenderness.',
    vitalSigns: {
      bloodPressure: '118/76 mmHg',
      heartRate: '72 bpm',
      temperature: '98.4 °F',
      oxygenSaturation: '99%',
      respiratoryRate: '16 rpm',
    },
    clinicalObservations: 'Marked erythema surrounding operculum tooth #30. Panoramic radiograph indicates deep mesioangular impaction adjacent to inferior alveolar nerve margin. No purulent exudate observed.',
    diagnosis: 'Mesioangular Impaction with Pericoronal Inflammation (K01.1)',
    diagnosisCode: 'K01.1',
    procedurePerformed: 'Surgical extraction of impacted lower molar under local infiltration with 2% lidocaine + 1:100k epinephrine. Copious sterile saline debridement and 4-0 Vicryl suturing.',
    prescriptions: [
      {
        id: 'rx-1',
        medication: 'Amoxicillin / Clavulanate',
        dosage: '875/125 mg',
        frequency: 'Every 12 hours (BID)',
        duration: '7 days',
        instructions: 'Take with food and full glass of water. Complete full course.',
      },
      {
        id: 'rx-2',
        medication: 'Ketorolac Tromethamine',
        dosage: '10 mg',
        frequency: 'Every 6 hours as needed',
        duration: '5 days',
        instructions: 'For acute surgical discomfort. Do not exceed 40mg per 24 hours.',
      },
      {
        id: 'rx-3',
        medication: 'Chlorhexidine Gluconate 0.12%',
        dosage: '15 mL oral rinse',
        frequency: 'Twice daily',
        duration: '10 days',
        instructions: 'Gentle warm oral rinse 30 seconds after morning and evening meals. Do not rinse vigorously.',
      },
    ],
    followUpRecommendations: 'Suture resorption inspection scheduled in 10 days. Soft cold diet for first 48 hours. Avoid straw usage or smoking.',
    followUpDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    recordedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    discharged: true,
  },
];

const initialAppointments: Appointment[] = [
  {
    id: 'APT-7412',
    patientName: 'Eleanor Vance',
    patientPhone: '(555) 234-8901',
    patientEmail: 'eleanor.vance@example.com',
    patientAge: 38,
    gender: 'female',
    department: 'Oral Surgery & Advanced Implantology',
    specialty: 'oral_maxillofacial_surgery',
    doctorId: 'doc-dental-chen',
    doctorName: 'Dr. Arthur Chen, DDS, MD',
    appointmentDate: todayStr,
    timeSlot: '09:00 AM',
    reasonForVisit: 'Lower right molar impaction pain and surgical consultation',
    allergiesMedicalHistory: 'Penicillin allergy: None. Mild seasonal rhinitis.',
    priority: 'routine',
    status: 'treatment_completed',
    checkInTime: new Date(Date.now() - 3600000 * 4).toISOString(),
    consultationStartTime: new Date(Date.now() - 3600000 * 3.5).toISOString(),
    completedTime: new Date(Date.now() - 3600000 * 3).toISOString(),
    treatmentId: 'TRT-1029',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'APT-8194',
    patientName: 'Marcus Sterling',
    patientPhone: '(555) 472-9182',
    patientEmail: 'marcus.sterling@example.com',
    patientAge: 46,
    gender: 'male',
    department: 'Orthopedic & Reconstructive Surgery',
    specialty: 'outpatient_surgical_care',
    doctorId: 'doc-ortho-jenkins',
    doctorName: 'Dr. Sarah Jenkins, MD, FAAOS',
    appointmentDate: todayStr,
    timeSlot: '11:00 AM',
    reasonForVisit: 'Right knee acute twisting injury during athletic drill; persistent swelling and locking sensation.',
    allergiesMedicalHistory: 'Sulfa drugs. Hypertension (controlled with Lisinopril).',
    priority: 'urgent',
    status: 'in_consultation',
    checkInTime: new Date(Date.now() - 3600000 * 0.75).toISOString(),
    consultationStartTime: new Date(Date.now() - 3600000 * 0.25).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 0.25).toISOString(),
  },
  {
    id: 'APT-9243',
    patientName: 'Claire Abernathy',
    patientPhone: '(555) 781-6450',
    patientEmail: 'claire.abernathy@example.com',
    patientAge: 29,
    gender: 'female',
    department: 'Kinetic Rehabilitation & Sports Therapy',
    specialty: 'orthopedic_physical_therapy',
    doctorId: 'doc-therapy-vance',
    doctorName: 'Dr. David Vance, DPT, OCS',
    appointmentDate: todayStr,
    timeSlot: '02:00 PM',
    reasonForVisit: 'Post-op ACL reconstruction rehabilitation evaluation (Week 6 mobility assessment).',
    allergiesMedicalHistory: 'Latex allergy. No prior major illnesses.',
    priority: 'routine',
    status: 'checked_in',
    checkInTime: new Date(Date.now() - 600000).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: 'APT-9820',
    patientName: 'Julian Hayes',
    patientPhone: '(555) 619-3384',
    patientEmail: 'julian.hayes@example.com',
    patientAge: 52,
    gender: 'male',
    department: 'Oral Surgery & Advanced Implantology',
    specialty: 'oral_maxillofacial_surgery',
    doctorId: 'doc-dental-chen',
    doctorName: 'Dr. Arthur Chen, DDS, MD',
    appointmentDate: todayStr,
    timeSlot: '04:00 PM',
    reasonForVisit: 'Pre-implant sinus lift consultation and 3D CBCT bone density review.',
    allergiesMedicalHistory: 'No known drug allergies.',
    priority: 'routine',
    status: 'scheduled',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
];

function getDatabase(): HospitalDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.appointments) && Array.isArray(parsed.doctors)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading database file, resetting to initial state:', err);
  }

  const initialDb: HospitalDatabase = {
    doctors: initialDoctors,
    appointments: initialAppointments,
    treatments: initialTreatments,
    lastUpdated: new Date().toISOString(),
  };

  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(db: HospitalDatabase): void {
  try {
    db.lastUpdated = new Date().toISOString();
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write database file:', err);
  }
}

// Active SSE Connections
const sseClients = new Set<express.Response>();

function broadcastSSE(eventType: string, payload: any) {
  const data = JSON.stringify({
    type: eventType,
    payload,
    timestamp: new Date().toISOString(),
  });
  
  for (const client of sseClients) {
    try {
      client.write(`event: ${eventType}\ndata: ${data}\n\n`);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Keep-alive heartbeat every 20 seconds
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': heartbeat\n\n');
    } catch {
      sseClients.delete(client);
    }
  }
}, 20000);

// --- SSE Realtime Stream ---
app.get('/api/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  });

  const db = getDatabase();
  res.write(`event: init\ndata: ${JSON.stringify({ type: 'init', payload: db, timestamp: new Date().toISOString() })}\n\n`);

  sseClients.add(res);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// --- REST Endpoints ---

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Get all doctors
app.get('/api/doctors', (req, res) => {
  const db = getDatabase();
  res.json(db.doctors);
});

// Get all appointments
app.get('/api/appointments', (req, res) => {
  const db = getDatabase();
  res.json(db.appointments);
});

// Get single appointment
app.get('/api/appointments/:id', (req, res) => {
  const db = getDatabase();
  const appointment = db.appointments.find((a) => a.id === req.params.id);
  if (!appointment) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }
  res.json(appointment);
});

// Book a new appointment
app.post('/api/appointments', (req, res) => {
  const db = getDatabase();
  const body = req.body;

  if (!body.patientName || !body.patientPhone || !body.doctorId || !body.appointmentDate || !body.timeSlot) {
    res.status(400).json({ error: 'Missing required appointment intake fields.' });
    return;
  }

  const doctor = db.doctors.find((d) => d.id === body.doctorId);
  const doctorName = doctor ? doctor.name : (body.doctorName || 'Assigned Specialist');
  const department = doctor ? doctor.department : (body.department || 'Specialized Clinic');
  const specialty = doctor ? doctor.specialty : (body.specialty || 'outpatient_surgical_care');

  // Generate unique ID
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newId = `APT-${randomSuffix}`;

  const nowIso = new Date().toISOString();
  const newAppointment: Appointment = {
    id: newId,
    patientName: body.patientName.trim(),
    patientPhone: body.patientPhone.trim(),
    patientEmail: body.patientEmail ? body.patientEmail.trim() : '',
    patientAge: body.patientAge ? Number(body.patientAge) : 30,
    gender: body.gender || 'prefer_not_to_say',
    department,
    specialty,
    doctorId: body.doctorId,
    doctorName,
    appointmentDate: body.appointmentDate,
    timeSlot: body.timeSlot,
    reasonForVisit: body.reasonForVisit ? body.reasonForVisit.trim() : 'Specialized consultation and evaluation',
    allergiesMedicalHistory: body.allergiesMedicalHistory ? body.allergiesMedicalHistory.trim() : 'None declared',
    priority: body.priority || 'routine',
    status: 'scheduled',
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  db.appointments.unshift(newAppointment);
  saveDatabase(db);

  broadcastSSE('appointment:created', newAppointment);

  res.status(201).json({ success: true, appointment: newAppointment });
});

// Update appointment status
app.patch('/api/appointments/:id/status', (req, res) => {
  const db = getDatabase();
  const { status } = req.body;

  const validStatuses = ['scheduled', 'checked_in', 'in_consultation', 'treatment_completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    return;
  }

  const appointmentIndex = db.appointments.findIndex((a) => a.id === req.params.id);
  if (appointmentIndex === -1) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }

  const appointment = db.appointments[appointmentIndex];
  appointment.status = status;
  appointment.updatedAt = new Date().toISOString();

  if (status === 'checked_in' && !appointment.checkInTime) {
    appointment.checkInTime = new Date().toISOString();
  } else if (status === 'in_consultation' && !appointment.consultationStartTime) {
    appointment.consultationStartTime = new Date().toISOString();
  } else if (status === 'treatment_completed' && !appointment.completedTime) {
    appointment.completedTime = new Date().toISOString();
  }

  db.appointments[appointmentIndex] = appointment;
  saveDatabase(db);

  broadcastSSE('appointment:updated', appointment);

  res.json({ success: true, appointment });
});

// Reschedule or update appointment details
app.patch('/api/appointments/:id', (req, res) => {
  const db = getDatabase();
  const appointmentIndex = db.appointments.findIndex((a) => a.id === req.params.id);
  if (appointmentIndex === -1) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }

  const appointment = {
    ...db.appointments[appointmentIndex],
    ...req.body,
    updatedAt: new Date().toISOString(),
  };

  db.appointments[appointmentIndex] = appointment;
  saveDatabase(db);

  broadcastSSE('appointment:updated', appointment);

  res.json({ success: true, appointment });
});

// Get all treatments
app.get('/api/treatments', (req, res) => {
  const db = getDatabase();
  res.json(db.treatments);
});

// Get treatment by appointment ID
app.get('/api/treatments/:appointmentId', (req, res) => {
  const db = getDatabase();
  const treatment = db.treatments.find((t) => t.appointmentId === req.params.appointmentId);
  if (!treatment) {
    res.status(404).json({ error: 'Treatment record not found for this appointment' });
    return;
  }
  res.json(treatment);
});

// Record a new clinical treatment and issue prescription
app.post('/api/treatments', (req, res) => {
  const db = getDatabase();
  const body = req.body;

  if (!body.appointmentId || !body.doctorId || !body.diagnosis || !body.procedurePerformed) {
    res.status(400).json({ error: 'Missing required clinical diagnosis or procedure details.' });
    return;
  }

  const appointment = db.appointments.find((a) => a.id === body.appointmentId);
  if (!appointment) {
    res.status(404).json({ error: 'Appointment does not exist in clinic registry.' });
    return;
  }

  const doctor = db.doctors.find((d) => d.id === body.doctorId);
  const doctorName = doctor ? doctor.name : (body.doctorName || appointment.doctorName);

  const treatmentId = `TRT-${Math.floor(1000 + Math.random() * 9000)}`;
  const nowIso = new Date().toISOString();

  const treatmentRecord: TreatmentRecord = {
    id: treatmentId,
    appointmentId: body.appointmentId,
    doctorId: body.doctorId,
    doctorName,
    patientName: appointment.patientName,
    patientAge: appointment.patientAge,
    chiefComplaint: body.chiefComplaint || appointment.reasonForVisit,
    vitalSigns: body.vitalSigns || {
      bloodPressure: '120/80 mmHg',
      heartRate: '72 bpm',
      temperature: '98.6 °F',
      oxygenSaturation: '99%',
      respiratoryRate: '16 rpm',
    },
    clinicalObservations: body.clinicalObservations ? body.clinicalObservations.trim() : 'Patient examined; procedure tolerated well.',
    diagnosis: body.diagnosis.trim(),
    diagnosisCode: body.diagnosisCode ? body.diagnosisCode.trim() : undefined,
    procedurePerformed: body.procedurePerformed.trim(),
    prescriptions: Array.isArray(body.prescriptions) ? body.prescriptions : [],
    followUpRecommendations: body.followUpRecommendations ? body.followUpRecommendations.trim() : 'Routine follow-up as advised.',
    followUpDate: body.followUpDate || undefined,
    recordedAt: nowIso,
    discharged: body.discharged !== undefined ? Boolean(body.discharged) : true,
  };

  db.treatments.unshift(treatmentRecord);

  // Automatically update the appointment status to treatment_completed
  appointment.status = 'treatment_completed';
  appointment.treatmentId = treatmentId;
  appointment.completedTime = nowIso;
  appointment.updatedAt = nowIso;

  saveDatabase(db);

  broadcastSSE('treatment:recorded', treatmentRecord);
  broadcastSSE('appointment:updated', appointment);

  res.status(201).json({
    success: true,
    treatment: treatmentRecord,
    appointment,
  });
});

// Reset demo database to initial state
app.post('/api/reset-data', (req, res) => {
  const initialDb: HospitalDatabase = {
    doctors: initialDoctors,
    appointments: initialAppointments,
    treatments: initialTreatments,
    lastUpdated: new Date().toISOString(),
  };
  saveDatabase(initialDb);
  broadcastSSE('init', initialDb);
  res.json({ success: true, message: 'Database reset to initial clinical demonstration state.' });
});

// --- Vite SPA Middleware ---
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[Meridian Clinical Center] Server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting server:', err);
  process.exit(1);
});

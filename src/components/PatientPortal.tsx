import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import {
  Calendar,
  Clock,
  ShieldCheck,
  Search,
  CheckCircle2,
  Stethoscope,
  FileText,
  User,
  MapPin,
  Sparkles,
  ArrowRight,
  Activity,
  AlertCircle,
} from 'lucide-react';
import type { Specialty } from '../types/hospital';

export const PatientPortal: React.FC = () => {
  const {
    doctors,
    appointments,
    treatments,
    selectedSpecialty,
    setSelectedSpecialty,
    setIsBookingOpen,
    setSelectedDoctorForBooking,
    trackedAppointmentId,
    setTrackedAppointmentId,
    setViewingPrescription,
  } = useHospital();

  const [searchCode, setSearchCode] = useState<string>('');
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Find tracked appointment if any
  const trackedAppointment = appointments.find((a) => a.id === trackedAppointmentId) || null;
  const trackedTreatment = trackedAppointment
    ? treatments.find((t) => t.appointmentId === trackedAppointment.id) || null
    : null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    const clean = searchCode.trim().toUpperCase();
    if (!clean) return;

    // Search by ID or patient phone or patient name
    const found = appointments.find(
      (a) =>
        a.id.toUpperCase() === clean ||
        a.patientPhone.includes(clean) ||
        a.patientName.toLowerCase().includes(clean.toLowerCase())
    );

    if (found) {
      setTrackedAppointmentId(found.id);
      setSearchCode('');
    } else {
      setLookupError(`No active record found for "${clean}". Please verify your Appointment Code.`);
    }
  };

  const handleBookDoctor = (doc: any) => {
    setSelectedDoctorForBooking(doc);
    setIsBookingOpen(true);
  };

  // Filter doctors by specialty
  const filteredDoctors = doctors.filter((doc) => {
    if (selectedSpecialty === 'all') return true;
    return doc.specialty === selectedSpecialty;
  });

  // Calculate status step
  const getStepNumber = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 1;
      case 'checked_in':
        return 2;
      case 'in_consultation':
        return 3;
      case 'treatment_completed':
        return 4;
      default:
        return 1;
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 text-white shadow-lg">
        <div className="relative min-h-[380px] flex items-center">
          <img
            src="/src/assets/images/clinic_specialty_hero_1792618731204.jpg"
            alt="Meridian Specialty Clinic Reception and Surgical Suites"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />

          <div className="relative z-10 max-w-3xl p-8 sm:p-12 space-y-5">
            <div className="flex items-center gap-2 text-xs text-teal-400 font-medium">
              <span>Oral & Maxillofacial</span>
              <span aria-hidden="true">·</span>
              <span>Advanced Outpatient Surgery</span>
              <span aria-hidden="true">·</span>
              <span>Kinetic Rehabilitation</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Specialized Surgical & Clinical Care, Coordinated in Real Time
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Book consultations directly with board-certified surgical, dental, and physical therapy specialists. Your intake records are immediately available to clinic clinicians, ensuring seamless care and digital prescription fulfillment.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedDoctorForBooking(null);
                  setIsBookingOpen(true);
                }}
                className="px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-lg shadow-md transition-all cursor-pointer flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book New Appointment</span>
              </button>

              <a
                href="#tracker"
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg backdrop-blur-sm transition-colors flex items-center gap-2"
              >
                <span>Track Existing Visit</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Real-Time Appointment Tracker & Lookup Section */}
      <section id="tracker" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Live Appointment & Treatment Tracker
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span>Real-Time Database Sync</span>
              <span aria-hidden="true">·</span>
              <span>Instant Reception & Doctor Queue Updates</span>
            </div>
          </div>

          {/* Quick Lookup Form */}
          <form onSubmit={handleLookup} className="flex items-center gap-2 max-w-md w-full">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Enter Appt Code (e.g. APT-8194) or name"
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 bg-white"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
            >
              Lookup
            </button>
          </form>
        </div>

        {lookupError && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{lookupError}</span>
          </div>
        )}

        {/* Tracked Appointment Card */}
        {trackedAppointment ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {trackedAppointment.id}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {trackedAppointment.patientName}
                  </h3>
                  <span className="text-xs text-slate-500">
                    ({trackedAppointment.patientAge} yrs · {trackedAppointment.gender})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span>{trackedAppointment.doctorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{trackedAppointment.department}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{trackedAppointment.appointmentDate} at {trackedAppointment.timeSlot}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {trackedAppointment.status === 'treatment_completed' && trackedTreatment && (
                  <button
                    type="button"
                    onClick={() =>
                      setViewingPrescription({
                        treatment: trackedTreatment,
                        appointment: trackedAppointment,
                      })
                    }
                    className="flex items-center gap-2 px-4 py-2 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Treatment & Rx</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setTrackedAppointmentId(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>

            {/* 4-Step Visual Progression */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  {
                    step: 1,
                    key: 'scheduled',
                    title: '1. Scheduled',
                    desc: 'Record in hospital DB',
                  },
                  {
                    step: 2,
                    key: 'checked_in',
                    title: '2. Checked In',
                    desc: 'Arrived at clinic suite',
                  },
                  {
                    step: 3,
                    key: 'in_consultation',
                    title: '3. In Consultation',
                    desc: 'With doctor in room',
                  },
                  {
                    step: 4,
                    key: 'treatment_completed',
                    title: '4. Treatment Ready',
                    desc: 'Prescriptions issued',
                  },
                ].map((s) => {
                  const currentStep = getStepNumber(trackedAppointment.status);
                  const isDone = currentStep >= s.step;
                  const isCurrent = currentStep === s.step;

                  return (
                    <div
                      key={s.key}
                      className={`p-3.5 rounded-lg border transition-all ${
                        isCurrent
                          ? 'border-teal-700 bg-teal-50/60 ring-1 ring-teal-700'
                          : isDone
                          ? 'border-slate-200 bg-slate-50 text-slate-900'
                          : 'border-slate-100 bg-white text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold">{s.title}</span>
                        {isDone && <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-500 leading-snug">{s.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* Status Banner details */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-teal-700" />
                  <span className="font-semibold text-slate-800">Current Status:</span>
                  <span className="text-slate-600">
                    {trackedAppointment.status === 'scheduled' && 'Appointment confirmed. Please arrive 10 minutes before your slot.'}
                    {trackedAppointment.status === 'checked_in' && 'Front desk check-in complete. The specialist will admit you shortly.'}
                    {trackedAppointment.status === 'in_consultation' && 'Active clinical procedure / consultation in progress.'}
                    {trackedAppointment.status === 'treatment_completed' && 'Treatment finalized. Your clinical summary and digital prescription are ready.'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Auto-Updating</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800">No Active Visit Selected</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Enter your Appointment Code above (e.g., try sample <code className="bg-white px-1.5 py-0.5 border rounded font-mono text-teal-800 font-bold">APT-8194</code> or <code className="bg-white px-1.5 py-0.5 border rounded font-mono text-teal-800 font-bold">APT-7412</code>), or book a new consultation below.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setTrackedAppointmentId('APT-8194')}
                className="text-xs font-mono text-teal-800 bg-white border border-slate-200 hover:border-teal-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                Track APT-8194 (In Consultation)
              </button>
              <button
                type="button"
                onClick={() => setTrackedAppointmentId('APT-7412')}
                className="text-xs font-mono text-teal-800 bg-white border border-slate-200 hover:border-teal-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                Track APT-7412 (Completed Rx)
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Specialties & Doctor Directory */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Clinical Specialties & Doctors
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Board-certified practitioners with specialized outpatient surgical and clinical suites
            </p>
          </div>

          {/* Specialty Filter Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {[
              { id: 'all', label: 'All Specialties' },
              { id: 'oral_maxillofacial_surgery', label: 'Dental & Maxillofacial' },
              { id: 'outpatient_surgical_care', label: 'Outpatient Surgery' },
              { id: 'orthopedic_physical_therapy', label: 'Physical Therapy' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedSpecialty(tab.id as any)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                  selectedSpecialty === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Doctor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredDoctors.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                {/* Doctor Headshot */}
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-slate-950/80 backdrop-blur-sm text-white rounded text-[11px] font-medium flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-teal-400" />
                    <span>{doc.room}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">
                      {doc.name}
                    </h3>
                    <p className="text-xs font-medium text-teal-800">{doc.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{doc.qualifications}</p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {doc.bio}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{doc.experienceYears}+ Yrs Clinical Experience</span>
                    <span className="font-mono text-teal-800 font-semibold">{doc.rating} ★ Rating</span>
                  </div>
                </div>
              </div>

              {/* Card Footer with Available Slots & Booking */}
              <div className="p-5 pt-0 space-y-3">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-[10px] text-slate-500 block mb-1 font-semibold uppercase tracking-wider">
                    Next Available Consultation Slots
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {doc.timeSlots.slice(0, 3).map((slot) => (
                      <span
                        key={slot}
                        className="font-mono text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-700"
                      >
                        {slot}
                      </span>
                    ))}
                    <span className="text-[10px] text-teal-700 font-medium self-center pl-1">
                      +{doc.timeSlots.length - 3} more
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookDoctor(doc)}
                  className="w-full py-2.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book with {doc.name.split(',')[0]}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Clinic Quality & Patient Preparation Guidelines */}
      <section className="bg-white border border-slate-200 rounded-xl p-8 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Clinical Patient Preparation Guidelines</h2>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
            <span>Specialty Intake Standards</span>
            <span aria-hidden="true">·</span>
            <span>Accredited Surgical, Dental & Therapy Procedures</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600">
          <div className="space-y-1.5 p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Oral & Maxillofacial Care</h3>
            <p className="leading-relaxed">
              For complex surgical extractions or implant consultations, please bring existing dental radiographs or CBCT scans if available. Fasting is only required if conscious IV sedation has been pre-arranged.
            </p>
          </div>

          <div className="space-y-1.5 p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Outpatient Surgery</h3>
            <p className="leading-relaxed">
              Arrive 15 minutes prior to scheduled slot for vitals intake. Wear loose, comfortable clothing suitable for joint examination. Complete full medical allergy declarations during intake.
            </p>
          </div>

          <div className="space-y-1.5 p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-bold text-slate-900 text-sm">Physical Rehabilitation</h3>
            <p className="leading-relaxed">
              Wear athletic or flexible clothing to facilitate kinetic range of motion assessment. Bring operative surgical discharge records if recovering from recent orthopedic interventions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

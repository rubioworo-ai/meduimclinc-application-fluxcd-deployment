import React, { useState, useEffect } from 'react';
import { useHospital } from '../context/HospitalContext';
import { X, Calendar, Clock, User, Phone, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { Specialty } from '../types/hospital';

export const BookingModal: React.FC = () => {
  const {
    isBookingOpen,
    setIsBookingOpen,
    doctors,
    selectedDoctorForBooking,
    setSelectedDoctorForBooking,
    bookNewAppointment,
    setActiveView,
  } = useHospital();

  const [doctorId, setDoctorId] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [patientEmail, setPatientEmail] = useState<string>('');
  const [patientAge, setPatientAge] = useState<number>(32);
  const [gender, setGender] = useState<'female' | 'male' | 'other' | 'prefer_not_to_say'>('female');
  const [appointmentDate, setAppointmentDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [reasonForVisit, setReasonForVisit] = useState<string>('');
  const [allergiesMedicalHistory, setAllergiesMedicalHistory] = useState<string>('');
  const [priority, setPriority] = useState<'routine' | 'urgent' | 'priority'>('routine');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDoctorForBooking) {
      setDoctorId(selectedDoctorForBooking.id);
      if (selectedDoctorForBooking.timeSlots.length > 0) {
        setTimeSlot(selectedDoctorForBooking.timeSlots[0]);
      }
    } else if (doctors.length > 0 && !doctorId) {
      setDoctorId(doctors[0].id);
      if (doctors[0].timeSlots.length > 0) {
        setTimeSlot(doctors[0].timeSlots[0]);
      }
    }
  }, [selectedDoctorForBooking, doctors, doctorId]);

  if (!isBookingOpen) return null;

  const currentDoctor = doctors.find((d) => d.id === doctorId) || doctors[0];

  const handleDoctorChange = (newDocId: string) => {
    setDoctorId(newDocId);
    const doc = doctors.find((d) => d.id === newDocId);
    if (doc && doc.timeSlots.length > 0) {
      setTimeSlot(doc.timeSlots[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient full name.');
      return;
    }
    if (!patientPhone.trim()) {
      setErrorMsg('Please enter a contact phone number.');
      return;
    }
    if (!reasonForVisit.trim()) {
      setErrorMsg('Please state the primary reason for visit or clinical symptoms.');
      return;
    }
    if (!timeSlot) {
      setErrorMsg('Please select an available appointment time slot.');
      return;
    }

    try {
      setIsSubmitting(true);
      const appointment = await bookNewAppointment({
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        patientEmail: patientEmail.trim() || undefined,
        patientAge: Number(patientAge) || 30,
        gender,
        doctorId: currentDoctor.id,
        appointmentDate,
        timeSlot,
        reasonForVisit: reasonForVisit.trim(),
        allergiesMedicalHistory: allergiesMedicalHistory.trim() || 'No known allergies reported',
        priority,
      });

      setConfirmedBookingId(appointment.id);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsBookingOpen(false);
    setConfirmedBookingId(null);
    setSelectedDoctorForBooking(null);
  };

  const handleTrackNow = () => {
    setIsBookingOpen(false);
    setConfirmedBookingId(null);
    setActiveView('patient');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {confirmedBookingId ? 'Appointment Confirmed' : 'Book Clinical Consultation'}
            </h2>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
              <span>Meridian Specialty Center</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time Patient Intake</span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedBookingId ? (
          /* Confirmation Success State */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900">Your Appointment is Registered</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Patient records have been securely added to the hospital database and synchronized with the clinic staff queue in real time.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-w-md mx-auto text-left space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">Appointment Code</span>
                <span className="text-sm font-mono font-bold text-teal-800 tabular-nums">
                  {confirmedBookingId}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">Patient Name</span>
                <span className="text-xs font-semibold text-slate-900">{patientName}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">Specialist</span>
                <span className="text-xs font-semibold text-slate-900">{currentDoctor?.name}</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs text-slate-500">Suite & Department</span>
                <span className="text-xs text-slate-700">{currentDoctor?.room}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Date & Slot</span>
                <span className="text-xs font-mono font-semibold text-slate-900">
                  {appointmentDate} · {timeSlot}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleTrackNow}
                className="px-5 py-2.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                Track Live Status
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Intake Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {errorMsg && (
              <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Doctor & Specialty Selection */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-900">
                1. Select Specialist & Clinical Department
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {doctors.map((doc) => {
                  const isSelected = doc.id === currentDoctor?.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleDoctorChange(doc.id)}
                      className={`p-3 text-left border rounded-lg transition-all cursor-pointer ${
                        isSelected
                          ? 'border-teal-700 bg-teal-50/50 ring-1 ring-teal-700'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <img
                          src={doc.image}
                          alt={doc.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 leading-tight">{doc.name}</p>
                          <p className="text-[10px] text-teal-700 font-medium">{doc.specialtyLabel}</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-tight">{doc.room}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date & Time Slot */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Appointment Date
                </label>
                <input
                  type="date"
                  value={appointmentDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 bg-white"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Available Time Slot
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {currentDoctor?.timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`py-1.5 text-[11px] font-mono rounded border transition-colors cursor-pointer ${
                        timeSlot === slot
                          ? 'bg-teal-800 text-white border-teal-800 font-medium'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Patient Demographics */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                2. Patient Demographics & Intake
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] text-slate-600 block mb-1">Full Legal Name *</span>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Rachel Montgomery"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                    required
                  />
                </div>

                <div>
                  <span className="text-[11px] text-slate-600 block mb-1">Phone Number *</span>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="e.g. (555) 729-1049"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                    required
                  />
                </div>

                <div>
                  <span className="text-[11px] text-slate-600 block mb-1">Email Address (Optional)</span>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-slate-600 block mb-1">Age</span>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={patientAge}
                      onChange={(e) => setPatientAge(parseInt(e.target.value) || 0)}
                      className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                    />
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-600 block mb-1">Gender</span>
                    <select
                      value={gender}
                      onChange={(e: any) => setGender(e.target.value)}
                      className="w-full text-xs px-2 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 bg-white"
                    >
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Decline</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Clinical Background & Reason */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                3. Clinical Intake & Safety Record
              </label>

              <div>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Primary Reason for Consultation / Symptoms *
                </span>
                <textarea
                  rows={2}
                  value={reasonForVisit}
                  onChange={(e) => setReasonForVisit(e.target.value)}
                  placeholder="Describe your current discomfort, symptoms, or requested surgical/dental/therapy procedure..."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                  required
                />
              </div>

              <div>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Known Drug Allergies & Relevant Medical History
                </span>
                <input
                  type="text"
                  value={allergiesMedicalHistory}
                  onChange={(e) => setAllergiesMedicalHistory(e.target.value)}
                  placeholder="e.g. Penicillin, Latex, High Blood Pressure, or 'None'"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                />
              </div>

              <div className="flex items-center gap-4 pt-1">
                <span className="text-[11px] text-slate-600 font-medium">Triage Priority:</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="priority"
                    checked={priority === 'routine'}
                    onChange={() => setPriority('routine')}
                    className="accent-teal-700"
                  />
                  <span>Routine Scheduled</span>
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="priority"
                    checked={priority === 'urgent'}
                    onChange={() => setPriority('urgent')}
                    className="accent-amber-600"
                  />
                  <span>Urgent Assessment</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Registering...' : 'Confirm Appointment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

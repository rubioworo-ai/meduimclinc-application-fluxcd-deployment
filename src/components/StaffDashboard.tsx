import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import {
  Users,
  Clock,
  Activity,
  CheckCircle2,
  Search,
  Filter,
  Stethoscope,
  FileText,
  UserCheck,
  AlertTriangle,
  Play,
  RotateCcw,
  Calendar,
  Pill,
} from 'lucide-react';
import type { Appointment, AppointmentStatus } from '../types/hospital';

export const StaffDashboard: React.FC = () => {
  const {
    appointments,
    doctors,
    treatments,
    updateStatus,
    setActiveTreatmentAppointment,
    setViewingPrescription,
    setIsBookingOpen,
    setSelectedDoctorForBooking,
  } = useHospital();

  const [activeTab, setActiveTab] = useState<'queue' | 'records'>('queue');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');

  // Key KPI metrics
  const totalCount = appointments.length;
  const waitingCount = appointments.filter((a) => a.status === 'checked_in').length;
  const inConsultationCount = appointments.filter((a) => a.status === 'in_consultation').length;
  const completedCount = appointments.filter((a) => a.status === 'treatment_completed').length;

  // Filtered queue appointments
  const filteredAppointments = appointments.filter((apt) => {
    // Search
    const matchesSearch =
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.patientPhone.includes(searchQuery) ||
      apt.doctorName.toLowerCase().includes(searchQuery.toLowerCase());

    // Status
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;

    // Doctor
    const matchesDoctor = doctorFilter === 'all' || apt.doctorId === doctorFilter;

    return matchesSearch && matchesStatus && matchesDoctor;
  });

  // Filtered treatment records
  const filteredTreatments = treatments.filter((trt) => {
    return (
      trt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trt.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trt.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trt.doctorName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleCheckIn = async (apt: Appointment) => {
    try {
      await updateStatus(apt.id, 'checked_in');
    } catch (err) {
      console.error('Check in failed:', err);
    }
  };

  const handleStartConsultation = async (apt: Appointment) => {
    try {
      if (apt.status !== 'in_consultation') {
        await updateStatus(apt.id, 'in_consultation');
      }
      setActiveTreatmentAppointment(apt);
    } catch (err) {
      console.error('Start consultation failed:', err);
    }
  };

  const handleViewPrescription = (apt: Appointment) => {
    const trt = treatments.find((t) => t.appointmentId === apt.id);
    if (trt) {
      setViewingPrescription({ treatment: trt, appointment: apt });
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Section & Mode Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Clinic Operations & Clinician Board
          </h1>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <span>Live Triage Queue</span>
            <span aria-hidden="true">·</span>
            <span>Treatment Records Archive</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-teal-800">Hospital Database Synchronized</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('queue')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'queue'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Queue ({appointments.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('records')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap cursor-pointer ${
                activeTab === 'records'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clinical Records ({treatments.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedDoctorForBooking(null);
              setIsBookingOpen(true);
            }}
            className="px-3.5 py-1.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer shrink-0"
          >
            + New Walk-in Intake
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Today's Total Registry</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900 tabular-nums">{totalCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">All scheduled visits</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Checked In / Waiting</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-amber-600 tabular-nums">{waitingCount}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Lobby triage ready</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>In Consultation / Surgery</span>
            <Activity className="w-4 h-4 text-teal-700" />
          </div>
          <p className="text-2xl font-bold font-mono text-teal-800 tabular-nums">
            {inConsultationCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Active doctor procedure</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Completed & Discharged</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-600 tabular-nums">
            {completedCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Treatments & Rx logged</p>
        </div>
      </div>

      {/* Main View Area: Queue vs Records */}
      {activeTab === 'queue' ? (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          {/* Controls Bar */}
          <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient, ID, phone..."
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-2.5 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
              >
                <option value="all">All Statuses</option>
                <option value="scheduled">Scheduled</option>
                <option value="checked_in">Checked In</option>
                <option value="in_consultation">In Consultation</option>
                <option value="treatment_completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              {/* Doctor Filter */}
              <select
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
                className="text-xs px-2.5 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
              >
                <option value="all">All Doctors</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Queue Table */}
          {filteredAppointments.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500">
              No appointments matching the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/70 text-slate-700 border-b border-slate-200 font-semibold">
                    <th className="p-3.5">Ref ID</th>
                    <th className="p-3.5">Patient Details</th>
                    <th className="p-3.5">Department & Specialist</th>
                    <th className="p-3.5">Time Slot</th>
                    <th className="p-3.5">Chief Complaint & Allergies</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Clinical Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* ID */}
                      <td className="p-3.5 font-mono font-bold text-teal-800 tabular-nums">
                        {apt.id}
                        {apt.priority === 'urgent' && (
                          <span className="block text-[10px] text-red-600 font-semibold">
                            URGENT
                          </span>
                        )}
                      </td>

                      {/* Patient */}
                      <td className="p-3.5">
                        <p className="font-bold text-slate-900">{apt.patientName}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {apt.patientPhone} · {apt.patientAge}y ({apt.gender})
                        </p>
                      </td>

                      {/* Specialist */}
                      <td className="p-3.5">
                        <p className="font-medium text-slate-800">{apt.doctorName}</p>
                        <p className="text-[11px] text-slate-500">{apt.department}</p>
                      </td>

                      {/* Time */}
                      <td className="p-3.5 font-mono">
                        <p className="font-semibold text-slate-800">{apt.timeSlot}</p>
                        <p className="text-[11px] text-slate-500">{apt.appointmentDate}</p>
                      </td>

                      {/* Clinical Complaint */}
                      <td className="p-3.5 max-w-xs">
                        <p className="truncate font-medium text-slate-800" title={apt.reasonForVisit}>
                          {apt.reasonForVisit}
                        </p>
                        {apt.allergiesMedicalHistory && apt.allergiesMedicalHistory !== 'None declared' && (
                          <p className="text-[10px] text-amber-700 truncate font-mono">
                            Allergy: {apt.allergiesMedicalHistory}
                          </p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-3.5">
                        {apt.status === 'scheduled' && (
                          <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            Scheduled
                          </span>
                        )}
                        {apt.status === 'checked_in' && (
                          <span className="text-xs font-semibold text-amber-700 flex items-center gap-1.5">
                            <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                            Checked In
                          </span>
                        )}
                        {apt.status === 'in_consultation' && (
                          <span className="text-xs font-semibold text-teal-800 flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-teal-700 animate-spin" />
                            In Consultation
                          </span>
                        )}
                        {apt.status === 'treatment_completed' && (
                          <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Completed
                          </span>
                        )}
                        {apt.status === 'cancelled' && (
                          <span className="text-xs font-medium text-red-600">
                            Cancelled
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {apt.status === 'scheduled' && (
                            <button
                              type="button"
                              onClick={() => handleCheckIn(apt)}
                              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded text-xs transition-colors cursor-pointer"
                            >
                              Check In
                            </button>
                          )}

                          {(apt.status === 'checked_in' || apt.status === 'in_consultation') && (
                            <button
                              type="button"
                              onClick={() => handleStartConsultation(apt)}
                              className="px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white font-semibold rounded text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                            >
                              <Stethoscope className="w-3.5 h-3.5" />
                              <span>{apt.status === 'checked_in' ? 'Admit Doctor' : 'Open Workspace'}</span>
                            </button>
                          )}

                          {apt.status === 'treatment_completed' && (
                            <button
                              type="button"
                              onClick={() => handleViewPrescription(apt)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded text-xs transition-colors cursor-pointer flex items-center gap-1.5 border border-slate-200"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View Rx</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Treatment Records Archive */
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="relative w-80">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search diagnosis, patient, record ID..."
                className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 bg-white"
              />
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Total Recorded Treatments: {filteredTreatments.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTreatments.map((trt) => (
              <div
                key={trt.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                        {trt.id}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">{trt.patientName}</h3>
                      <p className="text-[11px] text-slate-500">
                        {trt.doctorName} · {new Date(trt.recordedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setViewingPrescription({
                          treatment: trt,
                          appointment: appointments.find((a) => a.id === trt.appointmentId),
                        })
                      }
                      className="px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Print Rx</span>
                    </button>
                  </div>

                  {/* Diagnosis */}
                  <div className="text-xs space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                      Diagnosis:
                    </span>
                    <p className="font-bold text-slate-900">{trt.diagnosis}</p>
                    <p className="text-slate-600 line-clamp-2 text-[11px]">{trt.procedurePerformed}</p>
                  </div>

                  {/* Prescribed Drugs */}
                  <div className="bg-slate-50 p-2.5 rounded border border-slate-100 text-xs">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1 mb-1">
                      <Pill className="w-3 h-3 text-teal-700" />
                      Prescriptions ({trt.prescriptions.length}):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {trt.prescriptions.map((p) => (
                        <span
                          key={p.id}
                          className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px] font-mono text-slate-700"
                        >
                          {p.medication} ({p.dosage})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Appt Ref: {trt.appointmentId}</span>
                  <span>Recorded: {new Date(trt.recordedAt).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

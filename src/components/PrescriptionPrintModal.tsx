import React from 'react';
import { useHospital } from '../context/HospitalContext';
import { X, Printer, ShieldCheck, HeartPulse, Stethoscope, Download } from 'lucide-react';

export const PrescriptionPrintModal: React.FC = () => {
  const { viewingPrescription, setViewingPrescription } = useHospital();

  if (!viewingPrescription) return null;

  const { treatment, appointment } = viewingPrescription;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="relative w-full max-w-3xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-6 print:border-none print:shadow-none">
        {/* Modal Controls (Hidden in print) */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-slate-200 bg-slate-50 print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-800">Clinical Treatment & Digital Prescription</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-xs font-mono text-teal-800 font-bold">{treatment.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-800 hover:bg-teal-900 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Prescription</span>
            </button>
            <button
              type="button"
              onClick={() => setViewingPrescription(null)}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Prescription Paper Body */}
        <div className="p-8 sm:p-10 space-y-6 text-slate-900 bg-white">
          {/* Clinic Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 rounded bg-teal-800 text-white flex items-center justify-center font-bold text-base">
                  M
                </div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                  MERIDIAN SPECIALTY CLINIC
                </h1>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Advanced Outpatient Surgery · Oral & Maxillofacial Care · Kinetic Rehabilitation
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                450 Meridian Medical Boulevard, Suite 500 · Clinical License #MED-88492-X
              </p>
            </div>

            <div className="text-right text-xs space-y-0.5">
              <p className="font-mono text-slate-500">Record ID: <span className="font-bold text-slate-900">{treatment.id}</span></p>
              <p className="font-mono text-slate-500">Appt Code: <span className="font-bold text-slate-900">{treatment.appointmentId}</span></p>
              <p className="font-mono text-slate-500">
                Date: <span className="font-medium text-slate-900">{new Date(treatment.recordedAt).toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          {/* Patient & Attending Physician Info Grid */}
          <div className="grid grid-cols-2 gap-6 bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs">
            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Patient Demographics</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{treatment.patientName}</p>
              <p className="text-slate-600 mt-0.5">
                Age: <span className="font-mono font-medium">{treatment.patientAge} years</span> · Status: Discharged
              </p>
              {appointment?.allergiesMedicalHistory && (
                <p className="text-red-700 text-[11px] font-medium mt-1">
                  Allergies: {appointment.allergiesMedicalHistory}
                </p>
              )}
            </div>

            <div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Attending Specialist</p>
              <p className="text-sm font-bold text-slate-900 mt-1">{treatment.doctorName}</p>
              <p className="text-slate-600 mt-0.5">{appointment?.department || 'Specialized Clinic'}</p>
              <p className="text-[11px] text-teal-800 font-mono mt-0.5">Verified Medical Authority</p>
            </div>
          </div>

          {/* Vitals Summary */}
          {treatment.vitalSigns && (
            <div className="border border-slate-200 rounded-lg p-3 text-xs">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-teal-700" />
                Recorded Clinical Vitals
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 block text-[10px]">BP:</span>
                  <span className="font-bold text-slate-900">{treatment.vitalSigns.bloodPressure}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Heart Rate:</span>
                  <span className="font-bold text-slate-900">{treatment.vitalSigns.heartRate}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Temperature:</span>
                  <span className="font-bold text-slate-900">{treatment.vitalSigns.temperature}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">SpO2 / Pulse Ox:</span>
                  <span className="font-bold text-slate-900">{treatment.vitalSigns.oxygenSaturation}</span>
                </div>
              </div>
            </div>
          )}

          {/* Diagnosis & Procedure */}
          <div className="space-y-3 text-xs">
            <div className="border-b border-slate-100 pb-2.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-0.5">
                Clinical Diagnosis
              </span>
              <p className="text-sm font-bold text-slate-900">
                {treatment.diagnosis}
                {treatment.diagnosisCode && (
                  <span className="ml-2 font-mono text-xs font-normal text-slate-500">
                    (ICD-10: {treatment.diagnosisCode})
                  </span>
                )}
              </p>
            </div>

            <div className="border-b border-slate-100 pb-2.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block mb-0.5">
                Procedure / Treatment Performed
              </span>
              <p className="text-slate-700 leading-relaxed">
                {treatment.procedurePerformed}
              </p>
            </div>
          </div>

          {/* Official Rx Medication Section */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-serif font-black text-teal-900">℞</span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Itemized Medical Prescriptions
              </span>
            </div>

            {treatment.prescriptions.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded">
                No pharmacological prescription prescribed during this consultation.
              </p>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="p-2.5 font-semibold">Medication & Form</th>
                      <th className="p-2.5 font-semibold">Dosage</th>
                      <th className="p-2.5 font-semibold">Frequency</th>
                      <th className="p-2.5 font-semibold">Duration</th>
                      <th className="p-2.5 font-semibold">Instructions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {treatment.prescriptions.map((rx) => (
                      <tr key={rx.id} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-bold text-slate-900">{rx.medication}</td>
                        <td className="p-2.5 font-mono text-slate-700">{rx.dosage}</td>
                        <td className="p-2.5 text-slate-700">{rx.frequency}</td>
                        <td className="p-2.5 text-slate-700">{rx.duration}</td>
                        <td className="p-2.5 text-slate-600 italic">{rx.instructions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Follow-up & Recommendations */}
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">
              Patient Care & Follow-Up Protocol
            </span>
            <p className="text-slate-800 leading-relaxed font-medium">
              {treatment.followUpRecommendations}
            </p>
            {treatment.followUpDate && (
              <p className="text-[11px] text-teal-800 font-mono pt-1">
                Scheduled Follow-up Date: {treatment.followUpDate}
              </p>
            )}
          </div>

          {/* Official Signature Block */}
          <div className="pt-8 flex items-end justify-between border-t border-slate-200 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-teal-800">
                <ShieldCheck className="w-4 h-4" />
                <span className="font-semibold text-[11px]">Officially Authenticated Clinical Record</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Database Entry Timestamp: {new Date(treatment.recordedAt).toLocaleString()}
              </p>
            </div>

            <div className="text-right">
              <div className="inline-block border-b border-slate-400 pb-1 w-52">
                <p className="font-serif italic text-sm text-slate-800">{treatment.doctorName}</p>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-1">
                Authorized Signature & Medical Stamp
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useHospital } from '../context/HospitalContext';
import {
  X,
  Stethoscope,
  Activity,
  Pill,
  Plus,
  Trash2,
  FileCheck2,
  AlertTriangle,
  ClipboardList,
  HeartPulse,
} from 'lucide-react';
import type { PrescriptionItem, VitalSigns } from '../types/hospital';

export const TreatmentWorkspaceModal: React.FC = () => {
  const {
    activeTreatmentAppointment,
    setActiveTreatmentAppointment,
    submitTreatment,
    setViewingPrescription,
  } = useHospital();

  const [bloodPressure, setBloodPressure] = useState<string>('120/80 mmHg');
  const [heartRate, setHeartRate] = useState<string>('72 bpm');
  const [temperature, setTemperature] = useState<string>('98.6 °F');
  const [oxygenSaturation, setOxygenSaturation] = useState<string>('99%');
  const [respiratoryRate, setRespiratoryRate] = useState<string>('16 rpm');

  const [clinicalObservations, setClinicalObservations] = useState<string>(
    'Patient alert and oriented. Focused clinical examination conducted in treatment suite.'
  );
  const [diagnosis, setDiagnosis] = useState<string>('');
  const [diagnosisCode, setDiagnosisCode] = useState<string>('');
  const [procedurePerformed, setProcedurePerformed] = useState<string>('');

  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([
    {
      id: 'rx-' + Math.random().toString(36).substring(2, 7),
      medication: 'Amoxicillin / Clavulanate',
      dosage: '875/125 mg',
      frequency: 'Every 12 hours (BID)',
      duration: '7 days',
      instructions: 'Take with food and large glass of water. Complete full course.',
    },
  ]);

  const [followUpRecommendations, setFollowUpRecommendations] = useState<string>(
    'Follow prescribed regimen. Return for review in 7-10 days or immediately if acute symptoms recur.'
  );
  const [followUpDate, setFollowUpDate] = useState<string>(() => {
    return new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!activeTreatmentAppointment) return null;

  const apt = activeTreatmentAppointment;

  // Prescription builder handlers
  const handleAddMedication = () => {
    setPrescriptions((prev) => [
      ...prev,
      {
        id: 'rx-' + Math.random().toString(36).substring(2, 7),
        medication: '',
        dosage: '',
        frequency: 'Daily',
        duration: '5 days',
        instructions: 'Take as directed.',
      },
    ]);
  };

  const handleUpdateMedication = (id: string, field: keyof PrescriptionItem, value: string) => {
    setPrescriptions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveMedication = (id: string) => {
    setPrescriptions((prev) => prev.filter((item) => item.id !== id));
  };

  // Quick preset helper for clinical ease of use
  const handleApplyPreset = (type: 'dental' | 'surgical' | 'therapy') => {
    if (type === 'dental') {
      setDiagnosis('Acute Apical Periodontitis & Opercular Trauma');
      setDiagnosisCode('K04.4');
      setProcedurePerformed('Surgical flap debridement, targeted root surface instrumentation, sterile irrigation with 0.12% chlorhexidine, and hemostatic placement.');
      setPrescriptions([
        {
          id: 'rx-d1',
          medication: 'Amoxicillin',
          dosage: '500 mg',
          frequency: 'Every 8 hours (TID)',
          duration: '7 days',
          instructions: 'Take with full glass of water. Finish entire supply.',
        },
        {
          id: 'rx-d2',
          medication: 'Ibuprofen',
          dosage: '600 mg',
          frequency: 'Every 6 hours as needed',
          duration: '5 days',
          instructions: 'Take after meals for surgical inflammation.',
        },
      ]);
    } else if (type === 'surgical') {
      setDiagnosis('Meniscal Tear with Articular Effusion');
      setDiagnosisCode('M23.2');
      setProcedurePerformed('Outpatient arthroscopic evaluation, targeted partial debridement, joint lavage, and bupivacaine regional nerve blockade.');
      setPrescriptions([
        {
          id: 'rx-s1',
          medication: 'Celecoxib',
          dosage: '200 mg',
          frequency: 'Once daily',
          duration: '10 days',
          instructions: 'Take with morning meal to reduce articular swelling.',
        },
        {
          id: 'rx-s2',
          medication: 'Acetaminophen / Codeine',
          dosage: '300/30 mg',
          frequency: 'Every 6 hours PRN',
          duration: '3 days',
          instructions: 'For breakthrough post-procedure pain only. Do not drive.',
        },
      ]);
    } else {
      setDiagnosis('Cervical Radiculopathy & Myofascial Kinetic Dysfunction');
      setDiagnosisCode('M54.12');
      setProcedurePerformed('Manual targeted cervical decompression, neuromuscular kinetic re-education, and supervised therapeutic range exercises.');
      setPrescriptions([
        {
          id: 'rx-t1',
          medication: 'Cyclobenzaprine HCl',
          dosage: '5 mg',
          frequency: 'At bedtime',
          duration: '7 days',
          instructions: 'For acute muscle spasm relief. May cause drowsiness.',
        },
        {
          id: 'rx-t2',
          medication: 'Diclofenac Sodium 1% Topical Gel',
          dosage: '4 grams application',
          frequency: 'Twice daily',
          duration: '14 days',
          instructions: 'Apply gently to affected cervical paraspinal area.',
        },
      ]);
    }
  };

  const handleFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!diagnosis.trim()) {
      setErrorMsg('Please specify the primary clinical diagnosis.');
      return;
    }
    if (!procedurePerformed.trim()) {
      setErrorMsg('Please document the procedure or clinical treatment delivered.');
      return;
    }

    try {
      setIsSubmitting(true);
      const vitals: VitalSigns = {
        bloodPressure,
        heartRate,
        temperature,
        oxygenSaturation,
        respiratoryRate,
      };

      const treatment = await submitTreatment({
        appointmentId: apt.id,
        doctorId: apt.doctorId,
        doctorName: apt.doctorName,
        vitalSigns: vitals,
        clinicalObservations,
        diagnosis,
        diagnosisCode: diagnosisCode || undefined,
        procedurePerformed,
        prescriptions,
        followUpRecommendations,
        followUpDate: followUpDate || undefined,
        discharged: true,
      });

      // Close this modal and open prescription print view immediately
      setActiveTreatmentAppointment(null);
      setViewingPrescription({
        treatment,
        appointment: { ...apt, status: 'treatment_completed' },
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save treatment records.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-800 text-white flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  Clinical Treatment & Prescription Workspace
                </h2>
                <span className="font-mono text-xs font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  {apt.id}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span>{apt.doctorName}</span>
                <span aria-hidden="true">·</span>
                <span>{apt.department}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTreatmentAppointment(null)}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Clinical Body */}
        <form onSubmit={handleFinalize} className="p-6 overflow-y-auto space-y-6 flex-1">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Patient Overview Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-[11px] text-slate-500 block">Patient Name</span>
              <p className="font-bold text-slate-900 text-sm">{apt.patientName}</p>
              <p className="text-slate-500 mt-0.5">
                {apt.patientAge} yrs · {apt.gender}
              </p>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Contact</span>
              <p className="font-medium text-slate-800">{apt.patientPhone}</p>
              <p className="text-slate-500">{apt.patientEmail || 'No email provided'}</p>
            </div>
            <div className="md:col-span-2">
              <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-1 mb-0.5">
                <AlertTriangle className="w-3 h-3" />
                Allergies & Medical History (Critical)
              </span>
              <p className="font-medium text-slate-800 bg-amber-50/80 border border-amber-200/80 px-2.5 py-1 rounded">
                {apt.allergiesMedicalHistory || 'No declared allergies'}
              </p>
            </div>
          </div>

          {/* Presets Bar */}
          <div className="flex items-center justify-between bg-teal-50/70 border border-teal-100 rounded-lg p-3">
            <span className="text-xs font-semibold text-teal-900">Clinical Diagnosis Presets:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleApplyPreset('dental')}
                className="px-2.5 py-1 text-xs font-medium bg-white text-teal-800 border border-teal-200 rounded hover:bg-teal-50 transition-colors cursor-pointer"
              >
                Dental / Maxillofacial Preset
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset('surgical')}
                className="px-2.5 py-1 text-xs font-medium bg-white text-teal-800 border border-teal-200 rounded hover:bg-teal-50 transition-colors cursor-pointer"
              >
                Outpatient Surgery Preset
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset('therapy')}
                className="px-2.5 py-1 text-xs font-medium bg-white text-teal-800 border border-teal-200 rounded hover:bg-teal-50 transition-colors cursor-pointer"
              >
                Physical Therapy Preset
              </button>
            </div>
          </div>

          {/* Section 1: Vital Signs */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-teal-700" />
              1. Patient Vitals (Intake Verification)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Blood Pressure</span>
                <input
                  type="text"
                  value={bloodPressure}
                  onChange={(e) => setBloodPressure(e.target.value)}
                  className="w-full text-xs font-mono px-2.5 py-1.5 border border-slate-200 rounded-lg"
                  placeholder="120/80 mmHg"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Heart Rate</span>
                <input
                  type="text"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  className="w-full text-xs font-mono px-2.5 py-1.5 border border-slate-200 rounded-lg"
                  placeholder="72 bpm"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Body Temp</span>
                <input
                  type="text"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  className="w-full text-xs font-mono px-2.5 py-1.5 border border-slate-200 rounded-lg"
                  placeholder="98.6 °F"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block mb-1">O2 Saturation</span>
                <input
                  type="text"
                  value={oxygenSaturation}
                  onChange={(e) => setOxygenSaturation(e.target.value)}
                  className="w-full text-xs font-mono px-2.5 py-1.5 border border-slate-200 rounded-lg"
                  placeholder="99%"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block mb-1">Respiration</span>
                <input
                  type="text"
                  value={respiratoryRate}
                  onChange={(e) => setRespiratoryRate(e.target.value)}
                  className="w-full text-xs font-mono px-2.5 py-1.5 border border-slate-200 rounded-lg"
                  placeholder="16 rpm"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Clinical Findings & Diagnosis */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-teal-700" />
              2. Clinical Diagnosis & Procedure Delivered
            </h3>

            <div>
              <span className="text-[11px] text-slate-600 block mb-1">
                Clinical Observations & Examination Findings
              </span>
              <textarea
                rows={2}
                value={clinicalObservations}
                onChange={(e) => setClinicalObservations(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <span className="text-[11px] text-slate-600 block mb-1">
                  Primary Diagnosis *
                </span>
                <input
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Acute Traumatic Rotator Cuff Tear"
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                  required
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-600 block mb-1">
                  ICD-10 / Procedure Code
                </span>
                <input
                  type="text"
                  value={diagnosisCode}
                  onChange={(e) => setDiagnosisCode(e.target.value)}
                  placeholder="e.g. M75.10"
                  className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                />
              </div>
            </div>

            <div>
              <span className="text-[11px] text-slate-600 block mb-1">
                Clinical / Surgical Procedure Performed *
              </span>
              <textarea
                rows={2}
                value={procedurePerformed}
                onChange={(e) => setProcedurePerformed(e.target.value)}
                placeholder="Document surgical maneuvers, anesthesia, therapy biomechanics, or tooth extractions performed..."
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
                required
              />
            </div>
          </div>

          {/* Section 3: Interactive Prescription Builder */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Pill className="w-4 h-4 text-teal-700" />
                3. Digital Prescription (Rx) Builder
              </h3>
              <button
                type="button"
                onClick={handleAddMedication}
                className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Medication</span>
              </button>
            </div>

            {prescriptions.length === 0 ? (
              <div className="p-4 border border-dashed border-slate-200 rounded-lg text-center text-xs text-slate-500">
                No medications prescribed for this consultation. Click "Add Medication" above if required.
              </div>
            ) : (
              <div className="space-y-2.5">
                {prescriptions.map((rx, idx) => (
                  <div
                    key={rx.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start text-xs"
                  >
                    <div className="sm:col-span-3">
                      <span className="text-[10px] text-slate-500 block mb-0.5">Medication Name</span>
                      <input
                        type="text"
                        value={rx.medication}
                        onChange={(e) => handleUpdateMedication(rx.id, 'medication', e.target.value)}
                        placeholder="Drug & Form"
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded bg-white"
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[10px] text-slate-500 block mb-0.5">Dosage</span>
                      <input
                        type="text"
                        value={rx.dosage}
                        onChange={(e) => handleUpdateMedication(rx.id, 'dosage', e.target.value)}
                        placeholder="e.g. 500mg"
                        className="w-full text-xs font-mono px-2 py-1.5 border border-slate-200 rounded bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[10px] text-slate-500 block mb-0.5">Frequency</span>
                      <input
                        type="text"
                        value={rx.frequency}
                        onChange={(e) => handleUpdateMedication(rx.id, 'frequency', e.target.value)}
                        placeholder="e.g. BID / Daily"
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[10px] text-slate-500 block mb-0.5">Duration</span>
                      <input
                        type="text"
                        value={rx.duration}
                        onChange={(e) => handleUpdateMedication(rx.id, 'duration', e.target.value)}
                        placeholder="e.g. 7 days"
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[10px] text-slate-500 block mb-0.5">Instructions</span>
                      <input
                        type="text"
                        value={rx.instructions}
                        onChange={(e) => handleUpdateMedication(rx.id, 'instructions', e.target.value)}
                        placeholder="After food, etc."
                        className="w-full text-xs px-2 py-1.5 border border-slate-200 rounded bg-white"
                      />
                    </div>
                    <div className="sm:col-span-1 pt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveMedication(rx.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded transition-colors"
                        title="Remove drug"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Follow-up & Discharge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <span className="text-[11px] text-slate-600 block mb-1">
                Post-Treatment Recommendations & Instructions
              </span>
              <textarea
                rows={2}
                value={followUpRecommendations}
                onChange={(e) => setFollowUpRecommendations(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>

            <div>
              <span className="text-[11px] text-slate-600 block mb-1">
                Recommended Follow-Up Date
              </span>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-700 bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Date will be stamped onto patient prescription record.
              </p>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTreatmentAppointment(null)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Recording Treatment...' : 'Finalize Treatment & Issue Digital Rx'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

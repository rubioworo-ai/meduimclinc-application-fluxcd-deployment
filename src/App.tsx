import React from 'react';
import { HospitalProvider, useHospital } from './context/HospitalContext';
import { Header } from './components/Header';
import { PatientPortal } from './components/PatientPortal';
import { StaffDashboard } from './components/StaffDashboard';
import { BookingModal } from './components/BookingModal';
import { TreatmentWorkspaceModal } from './components/TreatmentWorkspaceModal';
import { PrescriptionPrintModal } from './components/PrescriptionPrintModal';
import { ShieldCheck, HeartPulse } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { activeView, isLoading } = useHospital();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full">
        {isLoading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-teal-800 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Synchronizing hospital clinical database...</p>
          </div>
        ) : activeView === 'patient' ? (
          <PatientPortal />
        ) : (
          <StaffDashboard />
        )}
      </main>

      {/* Clean quiet footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-teal-800" />
            <span className="font-semibold text-slate-800">Meridian Specialty Surgical & Clinical Center</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Accredited Outpatient Facility License #MED-88492-X</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Real-Time Bi-Directional Queue Architecture</span>
            <span aria-hidden="true">·</span>
            <span>HIPAA-Compliant Diagnostic Records</span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <BookingModal />
      <TreatmentWorkspaceModal />
      <PrescriptionPrintModal />
    </div>
  );
};

export default function App() {
  return (
    <HospitalProvider>
      <MainLayout />
    </HospitalProvider>
  );
}

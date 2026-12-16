import React from 'react';
import { useHospital } from '../context/HospitalContext';
import { Calendar, UserCheck, Stethoscope, RefreshCw, Activity } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    activeView,
    setActiveView,
    setIsBookingOpen,
    setSelectedDoctorForBooking,
    appointments,
    isConnectedRealtime,
    resetClinicDemo,
    liveStatusNotice,
  } = useHospital();

  const activeInClinic = appointments.filter(
    (a) => a.status === 'checked_in' || a.status === 'in_consultation'
  ).length;

  const handleOpenBooking = () => {
    setSelectedDoctorForBooking(null);
    setIsBookingOpen(true);
  };

  return (
    <>
      {/* Live update alert bar if message is present */}
      {liveStatusNotice && (
        <div className="bg-teal-900 text-teal-100 text-xs px-4 py-1.5 flex items-center justify-between transition-all">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-teal-300">Live Update</span>
              <span aria-hidden="true" className="text-teal-400">·</span>
              <span>{liveStatusNotice}</span>
            </div>
            <span className="text-[11px] text-teal-300 font-mono">Realtime Synced</span>
          </div>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title (Single text element wordmark in display face) */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-teal-800 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              M
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Meridian Specialty Clinic
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                <span>Surgical & Dental Center</span>
                <span aria-hidden="true">·</span>
                <span className={isConnectedRealtime ? 'text-teal-700' : 'text-slate-400'}>
                  {isConnectedRealtime ? 'Realtime Connected' : 'Syncing'}
                </span>
              </div>
            </div>
          </div>

          {/* Zone 2: Navigation & Dual-View Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('patient')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
                activeView === 'patient'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Patient Portal</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('staff')}
              className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-all whitespace-nowrap ${
                activeView === 'staff'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Staff & Doctor Board</span>
              {activeInClinic > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[10px] bg-teal-100 text-teal-800 font-bold rounded">
                  {activeInClinic}
                </span>
              )}
            </button>
          </div>

          {/* Zone 3: Primary Action & Reset */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={resetClinicDemo}
              title="Reset sample patient records"
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleOpenBooking}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shadow-sm cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Appointment</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

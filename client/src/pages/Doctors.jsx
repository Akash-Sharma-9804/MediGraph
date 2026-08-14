import React from 'react';
import { useFetch } from '../hooks/useApi';
import DoctorList from '../components/DoctorList';
import { Stethoscope } from 'lucide-react';

const Doctors = () => {
  const { data: doctors, loading, error } = useFetch('/doctors');

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-teal rounded-sm flex items-center justify-center">
          <Stethoscope className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Providers</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink truncate">Doctors</h2>
          <p className="text-slate text-sm sm:text-base">Healthcare providers and specializations</p>
        </div>
      </div>
      <DoctorList doctors={doctors} loading={loading} error={error} />
    </div>
  );
};

export default Doctors;

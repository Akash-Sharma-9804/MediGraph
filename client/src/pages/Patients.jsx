import React from 'react';
import { useFetch } from '../hooks/useApi';
import PatientList from '../components/PatientList';
import { Users } from 'lucide-react';

const Patients = () => {
  const { data: patients, loading, error, refetch } = useFetch('/patients');

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-teal rounded-sm flex items-center justify-center">
          <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Records</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink truncate">Patients</h2>
          <p className="text-slate text-sm sm:text-base">Manage and view patient records</p>
        </div>
      </div>
      <PatientList patients={patients} loading={loading} error={error} onRefresh={refetch} />
    </div>
  );
};

export default Patients;

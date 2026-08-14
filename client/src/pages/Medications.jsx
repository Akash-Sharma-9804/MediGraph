import React from 'react';
import { useFetch } from '../hooks/useApi';
import MedicationTable from '../components/MedicationTable';
import { Pill } from 'lucide-react';

const Medications = () => {
  const { data: medications, loading, error } = useFetch('/medications');

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-teal rounded-sm flex items-center justify-center">
          <Pill className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Catalog</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink truncate">Medications</h2>
          <p className="text-slate text-sm sm:text-base">Drug catalog and interaction profiles</p>
        </div>
      </div>
      <MedicationTable medications={medications} loading={loading} error={error} />
    </div>
  );
};

export default Medications;

import React, { useMemo } from 'react';
import { severityColor } from '../utils/formatters';
import LoadingSpinner from './LoadingSpinner';
import AlertBanner from './AlertBanner';
import { AlertTriangle, ShieldCheck, User } from 'lucide-react';

const severityIcons = {
  Critical: AlertTriangle,
  High: AlertTriangle,
  Moderate: AlertTriangle,
  Low: ShieldCheck,
};

const InteractionTable = ({ interactions, loading, error }) => {
  const grouped = useMemo(() => {
    if (!interactions) return [];
    const map = new Map();
    interactions.forEach((i) => {
      const key = `${i.medicationA}|${i.medicationB}|${i.severity}|${i.description}`;
      if (!map.has(key)) {
        map.set(key, {
          medicationA: i.medicationA,
          medicationB: i.medicationB,
          severity: i.severity,
          description: i.description,
          doctors: new Set(),
        });
      }
      const entry = map.get(key);
      if (i.doctorA) entry.doctors.add(i.doctorA);
      if (i.doctorB) entry.doctors.add(i.doctorB);
    });
    return Array.from(map.values()).map((entry) => ({
      ...entry,
      doctors: Array.from(entry.doctors).sort(),
    }));
  }, [interactions]);

  if (loading) return <LoadingSpinner message="Loading interactions..." />;
  if (error) return <AlertBanner type="error" message={error} title="Failed to load interactions" />;
  if (!interactions || interactions.length === 0) {
    return (
      <div className="text-center py-12 bg-paper border border-dashed border-line rounded-sm">
        <ShieldCheck className="w-12 h-12 text-teal mx-auto mb-3" />
        <div className="text-ink font-medium">No interactions detected</div>
        <div className="text-sm text-slate mt-1">This patient’s medications appear safe together.</div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="card overflow-hidden">
        <table className="min-w-[640px] w-full text-sm">
          <thead className="bg-paper border-b border-line">
            <tr>
              <th className="px-3 sm:px-5 py-3 sm:py-4 text-left font-semibold text-ink">Medication A</th>
              <th className="px-3 sm:px-5 py-3 sm:py-4 text-left font-semibold text-ink">Medication B</th>
              <th className="px-3 sm:px-5 py-3 sm:py-4 text-left font-semibold text-ink">Severity</th>
              <th className="px-3 sm:px-5 py-3 sm:py-4 text-left font-semibold text-ink">Description</th>
              <th className="px-3 sm:px-5 py-3 sm:py-4 text-left font-semibold text-ink">Prescribed By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {grouped.map((interaction, idx) => {
              const SeverityIcon = severityIcons[interaction.severity] || ShieldCheck;
              return (
                <tr key={idx} className="hover:bg-paper/50 transition-colors">
                  <td className="px-3 sm:px-5 py-3 sm:py-4">
                    <div className="font-semibold text-ink">{interaction.medicationA}</div>
                  </td>
                  <td className="px-3 sm:px-5 py-3 sm:py-4">
                    <div className="font-semibold text-ink">{interaction.medicationB}</div>
                  </td>
                  <td className="px-3 sm:px-5 py-3 sm:py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-bold border ${severityColor(interaction.severity)}`}>
                      <SeverityIcon className="w-3.5 h-3.5" />
                      {interaction.severity}
                    </span>
                  </td>
                  <td className="px-3 sm:px-5 py-3 sm:py-4 text-ink max-w-xs sm:max-w-md">{interaction.description}</td>
                  <td className="px-3 sm:px-5 py-3 sm:py-4">
                    <div className="flex flex-col gap-1">
                      {interaction.doctors.map((doctor) => (
                        <div key={doctor} className="flex items-center gap-1.5 text-xs text-ink">
                          <User className="w-3.5 h-3.5 text-slate" />
                          {doctor}
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InteractionTable;

import React, { useState, useMemo } from 'react';
import { useFetch } from '../hooks/useApi';
import SearchBar from '../components/SearchBar';
import InteractionTable from '../components/InteractionTable';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import { AlertTriangle, Users, ChevronRight, Activity } from 'lucide-react';

const SEVERITY_OPTIONS = ['All', 'Critical', 'High', 'Moderate', 'Low'];

const InteractionExplorer = () => {
  const { data: patients, loading: pLoading, error: pError } = useFetch('/patients');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');

  const { data: interactions, loading: iLoading, error: iError } = useFetch(
    selectedPatientId ? `/patients/${selectedPatientId}/interactions` : null
  );

  const filteredInteractions = useMemo(() => {
    if (!interactions) return [];
    if (severityFilter === 'All') return interactions;
    return interactions.filter((i) => i.severity === severityFilter);
  }, [interactions, severityFilter]);

  const dedupedCount = useMemo(() => {
    if (!interactions) return 0;
    const keys = new Set();
    interactions.forEach((i) => {
      keys.add(`${i.medicationA}|${i.medicationB}|${i.severity}|${i.description}`);
    });
    return keys.size;
  }, [interactions]);

  const filteredPatients = patients?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const selectedPatient = patients?.find((p) => p.id === selectedPatientId);

  if (pLoading) return <LoadingSpinner size="lg" message="Loading patients..." />;
  if (pError) return <AlertBanner type="error" message={pError} title="Failed to load patients" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-danger rounded-sm flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Analysis</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink truncate">Interaction Explorer</h2>
          <p className="text-slate text-sm sm:text-base">Analyze medication conflicts by patient</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        <div className="lg:col-span-1 card p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-teal" />
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Step 1</div>
              <h3 className="text-lg font-display font-semibold text-ink">Select Patient</h3>
            </div>
          </div>
          <SearchBar value={search} onChange={setSearch} placeholder="Search patients..." />
          <div className="mt-4 max-h-[300px] sm:max-h-[500px] overflow-y-auto border border-line rounded-sm">
            {filteredPatients.length === 0 ? (
              <div className="p-4 text-sm text-slate text-center">No patients found.</div>
            ) : (
              <ul className="divide-y divide-line">
                {filteredPatients.map((p) => (
                  <li
                    key={p.id}
                    className={`p-4 cursor-pointer transition-colors ${
                      selectedPatientId === p.id
                        ? 'bg-paper border-l-2 border-teal'
                        : 'hover:bg-paper border-l-2 border-transparent'
                    }`}
                    onClick={() => setSelectedPatientId(p.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`font-semibold ${selectedPatientId === p.id ? 'text-teal' : 'text-ink'}`}>
                          {p.name}
                        </div>
                        <div className="text-xs font-mono text-slate mt-0.5">{p.age} yrs • {p.gender}</div>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${selectedPatientId === p.id ? 'text-teal' : 'text-slate'}`} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedPatientId ? (
            <div className="space-y-6">
              <div className="card p-5 border-l-4 border-danger">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-6 h-6 text-danger" />
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Analyzing</div>
                    <div className="text-lg font-display font-semibold text-ink">{selectedPatient?.name}</div>
                  </div>
                </div>
                <div className="text-slate text-sm">
                  {dedupedCount} potential interaction{dedupedCount !== 1 ? 's' : ''} detected
                </div>
              </div>
              <div className="card p-5">
                <div className="flex flex-wrap gap-2 mb-4">
                  {SEVERITY_OPTIONS.map((sev) => (
                    <button
                      key={sev}
                      onClick={() => setSeverityFilter(sev)}
                      className={`px-3 py-1.5 text-xs font-medium border rounded-sm transition-colors ${
                        severityFilter === sev
                          ? 'bg-teal text-white border-teal'
                          : 'bg-white text-slate border-line hover:border-teal hover:text-teal'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
                <InteractionTable interactions={filteredInteractions} loading={iLoading} error={iError} />
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center card p-8">
              <div className="w-16 h-16 bg-paper border border-line rounded-sm flex items-center justify-center mb-4">
                <Users className="w-8 h-8 text-slate" />
              </div>
              <div className="text-ink font-medium text-lg">Select a patient to view interactions</div>
              <div className="text-slate text-sm mt-1">Choose from the patient list on the left</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InteractionExplorer;

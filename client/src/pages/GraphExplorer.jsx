import React, { useState, useMemo } from 'react';
import { useFetch } from '../hooks/useApi';
import SearchBar from '../components/SearchBar';
import GraphViewer from '../components/GraphViewer';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import { GitGraph, Users, ChevronRight, Network, Info, Stethoscope, Pill, Activity, AlertTriangle } from 'lucide-react';

const VIEW_DESCRIPTIONS = {
  careNetwork: {
    title: 'About this visualization',
    body: 'The patient is displayed at the center of the graph. Connected doctors represent healthcare providers involved in treatment. Connected medications represent active prescriptions. Conditions represent diagnosed medical conditions. Use this view to understand the patient\'s complete healthcare network.',
  },
  medicationConflicts: {
    title: 'About this visualization',
    body: 'This graph highlights medications that may interact with each other. Red edges represent severe interactions. Orange edges represent moderate interactions. Gray edges represent low-risk interactions. Doctors connected to medications indicate who prescribed them.',
  },
  riskPropagation: {
    title: 'About this visualization',
    body: 'This graph demonstrates how medication interactions propagate through a patient\'s care network. Multiple healthcare providers may prescribe medications independently. The graph identifies interaction chains and highlights high-risk medication pathways.',
  },
};

const GraphExplorer = () => {
  const { data: patients, loading: pLoading, error: pError } = useFetch('/patients');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('careNetwork'); // 'careNetwork' | 'medicationConflicts' | 'riskPropagation'

  const networkUrl = selectedPatientId
    ? `/patients/${selectedPatientId}/network/${
        viewMode === 'medicationConflicts' ? 'chain' : viewMode === 'riskPropagation' ? 'risk' : '1hop'
      }`
    : null;

  const { data: network, loading: nLoading, error: nError } = useFetch(networkUrl);

  const filteredPatients = patients?.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const selectedPatient = patients?.find((p) => p.id === selectedPatientId);

  // Compute risk summary from network data
  const riskSummary = useMemo(() => {
    if (!network?.nodes || !network?.edges) return null;
    const doctors = network.nodes.filter((n) => n.type === 'Doctor').length;
    const medications = network.nodes.filter((n) => n.type === 'Medication').length;
    const conditions = network.nodes.filter((n) => n.type === 'Condition').length;
    const conflictEdges = network.edges.filter((e) => e.label === 'INTERACTS_WITH');
    const conflicts = conflictEdges.length;
    const severities = ['Critical', 'High', 'Moderate', 'Low'];
    const highestSeverity = severities.find((s) => conflictEdges.some((e) => e.severity === s)) || 'None';
    return { doctors, medications, conditions, conflicts, highestSeverity };
  }, [network]);

  if (pLoading) return <LoadingSpinner size="lg" message="Loading patients..." />;
  if (pError) return <AlertBanner type="error" message={pError} title="Failed to load patients" />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-teal rounded-sm flex items-center justify-center">
          <GitGraph className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Visualization</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink truncate">Graph Explorer</h2>
          <p className="text-slate text-sm sm:text-base">Visualize patient care networks</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="card p-4 sm:p-5">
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

        <div className="lg:col-span-3">
          {selectedPatientId ? (
            <div className="space-y-4">
              <div className="card p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal rounded-sm flex items-center justify-center text-white">
                      <Network className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Patient Risk Summary</div>
                      <div className="text-lg font-display font-semibold text-ink">{selectedPatient?.name}</div>
                      {riskSummary ? (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate mt-1">
                          <span className="flex items-center gap-1"><Stethoscope className="w-3 h-3 text-teal" /> {riskSummary.doctors} providers</span>
                          <span className="flex items-center gap-1"><Pill className="w-3 h-3 text-teal" /> {riskSummary.medications} medications</span>
                          <span className="flex items-center gap-1"><Activity className="w-3 h-3 text-teal" /> {riskSummary.conditions} conditions</span>
                          <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-danger" /> {riskSummary.conflicts} conflicts</span>
                          {riskSummary.conflicts > 0 && (
                            <span className="flex items-center gap-1 font-medium">
                              Highest severity:
                              <span className={`${riskSummary.highestSeverity === 'Critical' || riskSummary.highestSeverity === 'High' ? 'text-danger' : riskSummary.highestSeverity === 'Moderate' ? 'text-amber' : 'text-slate'}`}>
                                {riskSummary.highestSeverity}
                              </span>
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="text-slate text-sm">{network?.nodes?.length || 0} nodes • {network?.edges?.length || 0} relationships</div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewMode('careNetwork')}
                      className={`px-3 py-1.5 text-xs font-medium border rounded-sm transition-colors ${
                        viewMode === 'careNetwork'
                          ? 'bg-teal text-white border-teal'
                          : 'bg-white text-slate border-line hover:border-teal hover:text-teal'
                      }`}
                    >
                      Care Network
                    </button>
                    <button
                      onClick={() => setViewMode('medicationConflicts')}
                      className={`px-3 py-1.5 text-xs font-medium border rounded-sm transition-colors ${
                        viewMode === 'medicationConflicts'
                          ? 'bg-teal text-white border-teal'
                          : 'bg-white text-slate border-line hover:border-teal hover:text-teal'
                      }`}
                    >
                      Medication Conflicts
                    </button>
                    <button
                      onClick={() => setViewMode('riskPropagation')}
                      className={`px-3 py-1.5 text-xs font-medium border rounded-sm transition-colors ${
                        viewMode === 'riskPropagation'
                          ? 'bg-teal text-white border-teal'
                          : 'bg-white text-slate border-line hover:border-teal hover:text-teal'
                      }`}
                    >
                      Risk Propagation
                    </button>
                  </div>
                </div>
              </div>

              {/* View mode description panel */}
              {VIEW_DESCRIPTIONS[viewMode] && (
                <div className="bg-paper border border-line rounded-sm p-3 sm:p-4 flex items-start gap-3">
                  <Info className="w-4 h-4 text-teal flex-shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-ink mb-1">{VIEW_DESCRIPTIONS[viewMode].title}</div>
                    <div className="text-xs text-slate leading-relaxed">{VIEW_DESCRIPTIONS[viewMode].body}</div>
                  </div>
                </div>
              )}

              {nLoading && <LoadingSpinner message="Building graph..." />}
              {nError && <AlertBanner type="error" message={nError} title="Failed to load graph" />}
              {network && <GraphViewer network={network} viewMode={viewMode} />}
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center card p-8">
              <div className="w-16 h-16 bg-paper border border-line rounded-sm flex items-center justify-center mb-4">
                <GitGraph className="w-8 h-8 text-slate" />
              </div>
              <div className="text-ink font-medium text-lg">Select a patient to explore their care graph</div>
              <div className="text-slate text-sm mt-1">Visualize doctors, medications, and conditions</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GraphExplorer;

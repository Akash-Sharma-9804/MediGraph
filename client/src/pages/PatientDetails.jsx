import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useFetch } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import InteractionTable from '../components/InteractionTable';
import { formatDate } from '../utils/formatters';
import {
  User,
  Mail,
  Phone,
  Calendar,
  UserCircle,
  Pill,
  AlertTriangle,
  ArrowLeft,
  Stethoscope,
  Activity,
  GitGraph,
  ShieldAlert,
} from 'lucide-react';

const PatientDetails = () => {
  const { id } = useParams();
  const { data: patient, loading: pLoading, error: pError } = useFetch(`/patients/${id}`);
  const { data: medications, loading: mLoading, error: mError } = useFetch(`/patients/${id}/medications`);
  const { data: interactions, loading: iLoading, error: iError } = useFetch(`/patients/${id}/interactions`);
  const { data: conditions, loading: cLoading, error: cError } = useFetch(`/patients/${id}/conditions`);
  const { data: prescribingDoctors, loading: pdLoading, error: pdError } = useFetch(`/patients/${id}/prescribing-doctors`);
  const { data: riskScore, loading: rsLoading, error: rsError } = useFetch(`/patients/${id}/risk-score`);

  const loading = pLoading || mLoading || iLoading || cLoading || pdLoading || rsLoading;
  const error = pError || mError || iError || cError || pdError || rsError;

  if (loading) return <LoadingSpinner size="lg" message="Loading patient details..." />;
  if (error) return <AlertBanner type="error" message={error} title="Failed to load patient" />;
  if (!patient) return <AlertBanner type="warning" message="Patient not found." />;

  const infoCards = [
    { label: 'Age', value: patient.age, icon: Calendar },
    { label: 'Gender', value: patient.gender, icon: UserCircle },
    { label: 'Email', value: patient.email, icon: Mail },
    { label: 'Phone', value: patient.phone, icon: Phone },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link
          to="/patients"
          className="p-2 text-slate hover:text-teal hover:bg-paper border border-line rounded-sm transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Patient Details</div>
          <h2 className="text-3xl font-display font-semibold text-ink">{patient.name}</h2>
        </div>
      </div>

      <div className="card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-teal rounded-sm flex items-center justify-center text-white">
            <User className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Patient ID</div>
            <div className="font-mono text-ink">{patient.id}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {infoCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-paper border border-line rounded-sm p-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white border border-line rounded-sm flex items-center justify-center text-teal">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-mono uppercase tracking-[0.18em] text-slate">{card.label}</div>
                    <div className="font-semibold text-ink truncate">{card.value}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Risk Score */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-danger rounded-sm flex items-center justify-center">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Risk Assessment</div>
            <h3 className="text-lg font-display font-semibold text-ink">Medication Risk Score</h3>
          </div>
        </div>

        {riskScore ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-paper border border-line rounded-sm p-4 text-center">
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-slate mb-1">Risk Score</div>
              <div className={`text-3xl font-display font-bold ${(riskScore.riskScore || 0) > 50 ? 'text-danger' : 'text-teal'}`}>
                {riskScore.riskScore || 0}
              </div>
            </div>
            <div className="bg-paper border border-line rounded-sm p-4 text-center">
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-slate mb-1">Interactions</div>
              <div className="text-3xl font-display font-bold text-ink">{riskScore.interactionCount || 0}</div>
            </div>
            <div className="bg-paper border border-line rounded-sm p-4 flex items-center justify-center">
              <div className="text-xs text-slate">
                {(riskScore.riskScore || 0) > 50 ? (
                  <span className="text-danger font-medium">High risk — review medication combinations</span>
                ) : (riskScore.riskScore || 0) > 20 ? (
                  <span className="text-amber font-medium">Moderate risk — monitor closely</span>
                ) : (
                  <span className="text-teal font-medium">Low risk — within acceptable range</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 text-slate">No risk data available.</div>
        )}
      </div>

      {/* Conditions */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Health Profile</div>
            <h3 className="text-lg font-display font-semibold text-ink">Conditions</h3>
          </div>
        </div>

        {conditions?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {conditions.map((c) => (
              <div key={c.id} className="border border-line rounded-sm p-3 sm:p-4 hover:border-teal-light transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-ink truncate">{c.name}</div>
                    <div className="text-sm text-slate truncate">{c.category}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-slate">No conditions recorded.</div>
        )}
      </div>

      {/* Prescribing Doctors */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center">
            <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Care Team</div>
            <h3 className="text-lg font-display font-semibold text-ink">Prescribing Doctors</h3>
          </div>
        </div>

        {prescribingDoctors?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {prescribingDoctors.map((d) => (
              <div key={d.id} className="border border-line rounded-sm p-3 sm:p-4 hover:border-teal-light transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-ink truncate">{d.name}</div>
                    <div className="text-sm text-slate truncate">{d.specialization}</div>
                    <div className="text-xs font-mono text-slate mt-1">{d.hospital}</div>
                  </div>
                </div>
                {d.medications && d.medications.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-line">
                    <div className="text-[10px] font-mono uppercase tracking-[0.15em] text-slate mb-1">Prescribed</div>
                    <div className="flex flex-wrap gap-1">
                      {d.medications.map((med, i) => (
                        <span key={i} className="text-xs bg-paper border border-line px-2 py-0.5 rounded-sm text-ink">
                          {med}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-slate">No prescribing doctors recorded.</div>
        )}
      </div>

      {/* Medications */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center">
            <Pill className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Active Prescriptions</div>
            <h3 className="text-lg font-display font-semibold text-ink">Current Medications</h3>
          </div>
        </div>

        {medications?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            {medications.map((med) => (
              <div key={med.id} className="border border-line rounded-sm p-3 sm:p-4 hover:border-teal-light transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-ink truncate">{med.name}</div>
                    <div className="text-sm text-slate truncate">{med.genericName}</div>
                  </div>
                  <span className="text-xs font-medium text-teal bg-paper px-2 py-1 rounded-sm border border-line flex-shrink-0">
                    {med.dosage}
                  </span>
                </div>
                <div className="mt-3 text-xs font-mono text-slate">
                  Since {formatDate(med.since)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 text-slate">No medications recorded.</div>
        )}
      </div>

      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-danger rounded-sm flex items-center justify-center">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Potential Conflicts</div>
            <h3 className="text-lg font-display font-semibold text-ink">Detected Interactions</h3>
          </div>
        </div>
        <InteractionTable interactions={interactions} loading={iLoading} error={iError} />
      </div>
    </div>
  );
};

export default PatientDetails;

import React, { useMemo } from 'react';
import { useFetch } from '../hooks/useApi';
import DashboardCards from '../components/DashboardCards';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Activity, ShieldAlert, TrendingUp, Users, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SEVERITY_COLORS = {
  Critical: '#C23B22',
  High: '#C23B22',
  Moderate: '#B8792C',
  Low: '#5B665F',
};

const Dashboard = () => {
  const { data: summary, loading, error } = useFetch('/dashboard/summary');

  const stats = {
    patients: summary?.counts?.patients || 0,
    medications: summary?.counts?.medications || 0,
    doctors: summary?.counts?.doctors || 0,
    critical: summary?.severityData ? summary.severityData.filter((s) => s.name === 'Critical' || s.name === 'High').reduce((a,b)=>a+(b.value||0),0) : 0,
  };

  const severityData = useMemo(() => {
    if (!summary?.severityData) return [];
    return summary.severityData.map((d) => ({ name: d.name, value: d.value, color: SEVERITY_COLORS[d.name] || '#5B665F' })).filter(d => d.value > 0);
  }, [summary]);

  const topMedications = useMemo(() => {
    if (!summary?.topMedications) return [];
    return summary.topMedications.map((m, i) => ({
      name: m.name.length > 12 ? m.name.slice(0, 12) + '...' : m.name,
      prescriptions: m.prescriptions,
    }));
  }, [summary]);

  // Demographics: prefer aggregated gender counts from the API when available; fall back to recent sample
  const recent = summary?.recentPatients || [];
  const genderCounts = summary?.counts?.gender || null;
  let malePct = null;
  let femalePct = null;
  if (genderCounts) {
    const maleCount = genderCounts.Male || genderCounts.male || 0;
    const femaleCount = genderCounts.Female || genderCounts.female || 0;
    // Use total patients as denominator when available for a stable percentage; otherwise use sum of known counts
    const totalPatients = stats.patients || 0;
    const knownTotal = maleCount + femaleCount + (genderCounts.Other || genderCounts.other || 0) + (genderCounts.Unknown || genderCounts.unknown || 0);
    const denom = totalPatients > 0 ? totalPatients : (knownTotal > 0 ? knownTotal : 0);
    if (denom > 0) {
      malePct = Math.round((maleCount / denom) * 100);
      femalePct = Math.round((femaleCount / denom) * 100);
    }
  } else if (recent.length) {
    malePct = Math.round((recent.filter((p) => p.gender === 'Male').length / recent.length) * 100);
    femalePct = Math.round((recent.filter((p) => p.gender === 'Female').length / recent.length) * 100);
  }

  if (loading) return <LoadingSpinner size="lg" message="Loading dashboard..." />;
  if (error) return <AlertBanner type="error" message={error} title="Failed to load dashboard" />;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate mb-1">Overview</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink">Dashboard</h2>
          <p className="text-slate mt-1 text-sm sm:text-base">Patients, medications, and interactions at a glance</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate bg-white px-3 py-2 sm:px-4 border border-line rounded-sm">
          <Activity className="w-4 h-4 text-teal" />
          <span className="font-mono text-xs">Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>

      <DashboardCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 mb-6">
        <div className="lg:col-span-1 card p-5">
          <div className="flex items-center gap-2 mb-5">
            <ShieldAlert className="w-5 h-5 text-danger" />
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Distribution</div>
              <h3 className="text-lg font-display font-semibold text-ink">Severity</h3>
            </div>
          </div>
          {severityData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate text-sm">No interaction data available</div>
          )}
        </div>

        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-teal" />
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Prescription Volume</div>
              <h3 className="text-lg font-display font-semibold text-ink">Most Prescribed Medications</h3>
            </div>
          </div>
          {topMedications.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topMedications} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#D9DCD3" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#5B665F' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#5B665F' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: 2, border: '1px solid #D9DCD3', boxShadow: 'none' }}
                  />
                  <Bar dataKey="prescriptions" fill="#2F5D57" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate text-sm">No medication data available</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        <div className="card p-4 sm:p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center text-white">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Demographics</div>
          </div>
          <div className="space-y-3">
            {recent.length > 0 ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-slate">Male</span>
                  <span className="font-mono font-medium text-ink">{malePct !== null ? `${malePct}%` : '—'}</span>
                </div>
                <div className="w-full bg-paper border border-line h-1.5">
                  <div
                    className="bg-teal h-1.5 transition-all duration-1000"
                    style={{ width: `${malePct !== null ? malePct : 0}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate">Female</span>
                  <span className="font-mono font-medium text-ink">{femalePct !== null ? `${femalePct}%` : '—'}</span>
                </div>
                <div className="w-full bg-paper border border-line h-1.5">
                  <div
                    className="bg-teal h-1.5 transition-all duration-1000"
                    style={{ width: `${femalePct !== null ? femalePct : 0}%` }}
                  />
                </div>
              </>
            ) : (
              <div className="text-slate text-sm">Demographic sample not available</div>
            )}
          </div>
        </div>

        <div className="card p-4 sm:p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-danger rounded-sm flex items-center justify-center text-white">
              <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">High Risk</div>
          </div>
          <div className="space-y-3">
            {summary?.highRiskPatients?.length > 0 ? (
              summary.highRiskPatients.slice(0, 5).map((p) => (
                <Link
                  key={p.id}
                  to={`/patients/${p.id}`}
                  className="flex items-center gap-3 p-3 bg-paper border border-line rounded-sm hover:border-teal-light transition-colors"
                >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-ink text-sm truncate">{p.name}</div>
                  <div className="text-xs font-mono text-slate">{p.age} yrs • {p.gender}</div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-display font-bold ${(p.riskScore || 0) > 50 ? 'text-danger' : 'text-teal'}`}>
                    {p.riskScore || 0}
                  </div>
                  <div className="text-[10px] font-mono text-slate">Score</div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate flex-shrink-0" />
              </Link>
              ))
            ) : (
              <div className="text-slate text-sm">No high-risk patients identified.</div>
            )}
          </div>
        </div>

        <div className="md:col-span-1 card p-4 sm:p-5">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate mb-4">Recent Activity</div>
          <div className="space-y-3">
            {[
              { action: 'Database seeded', time: 'Recently', icon: '🌱' },
              { action: `${stats.patients} patients loaded`, time: 'Recently', icon: '👥' },
              { action: `${stats.medications} medications indexed`, time: 'Recently', icon: '💊' },
              { action: `${stats.doctors} doctors registered`, time: 'Recently', icon: '🩺' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 sm:gap-4 p-3 bg-paper border border-line rounded-sm hover:border-teal-light transition-colors">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white border border-line rounded-sm flex items-center justify-center text-lg">
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-ink text-sm sm:text-base truncate">{item.action}</div>
                  <div className="text-xs font-mono text-slate">{item.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

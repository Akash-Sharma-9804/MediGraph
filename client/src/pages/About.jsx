import React from 'react';
import {
  Database,
  Pill,
  Stethoscope,
  AlertTriangle,
  GitBranch,
  Users,
  Activity,
  Network,
} from 'lucide-react';

const About = () => {
  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <img
          src="/logo.png"
          alt="MediGraph logo"
          className="w-12 h-12 sm:w-14 sm:h-14 object-contain flex-shrink-0"
        />
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Platform</div>
          <h2 className="text-2xl sm:text-3xl font-display font-semibold text-ink truncate">About MediGraph</h2>
          <p className="text-slate text-sm sm:text-base">Healthcare relationship analysis powered by graph databases</p>
        </div>
      </div>

      {/* What is MediGraph */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center text-white">
            <Database className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Overview</div>
            <h3 className="text-lg font-display font-semibold text-ink">What is MediGraph?</h3>
          </div>
        </div>
        <p className="text-slate text-sm sm:text-base leading-relaxed mb-4">
          MediGraph is a healthcare relationship analysis platform that uses a graph database to model and analyze connections between patients, healthcare providers, medications, medical conditions, and medication interactions.
        </p>
        <p className="text-slate text-sm sm:text-base leading-relaxed mb-4">
          Unlike traditional healthcare systems that store information in isolated tables, MediGraph represents healthcare entities as interconnected nodes. This approach makes it possible to detect hidden relationships that would otherwise be difficult to identify.
        </p>
        <p className="text-slate text-sm sm:text-base leading-relaxed">
          The application demonstrates why graph databases are superior for healthcare relationship analysis by answering complex questions such as:
        </p>
        <ul className="mt-3 space-y-2 text-sm text-slate list-disc list-inside">
          <li>Which medications interact with each other?</li>
          <li>Which doctors prescribed them?</li>
          <li>Which patients are affected by conflicts?</li>
          <li>How do medication conflicts propagate across a care network?</li>
        </ul>
      </div>

      {/* The Problem */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-danger rounded-sm flex items-center justify-center text-white">
            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Challenge</div>
            <h3 className="text-lg font-display font-semibold text-ink">The Problem</h3>
          </div>
        </div>
        <p className="text-slate text-sm sm:text-base leading-relaxed mb-4">
          Modern patients often receive care from multiple healthcare providers. A patient might visit a cardiologist, receive heart medication, then visit a pain specialist and receive pain medication, and then visit another physician for additional prescriptions.
        </p>
        <p className="text-slate text-sm sm:text-base leading-relaxed mb-4">
          Each doctor may prescribe medication independently. As the number of prescriptions increases, the probability of dangerous medication interactions also increases.
        </p>
        <p className="text-slate text-sm sm:text-base leading-relaxed">
          Traditional healthcare systems usually store this information in separate tables. As a result, indirect medication conflicts can remain undetected until they cause harm.
        </p>
      </div>

      {/* The Solution */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center text-white">
            <Network className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Approach</div>
            <h3 className="text-lg font-display font-semibold text-ink">The Solution</h3>
          </div>
        </div>
        <p className="text-slate text-sm sm:text-base leading-relaxed mb-4">
          MediGraph uses a graph database to connect Patient → Doctor → Medication → Condition → Medication Interactions. Because all entities are connected, the system can identify both direct and indirect relationships.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">
          {[
            { icon: Pill, title: 'Medication Conflict Detection', desc: 'Detect potentially dangerous medication combinations.' },
            { icon: Users, title: 'Cross-Provider Risk Detection', desc: 'Identify conflicts caused by different prescribers.' },
            { icon: Activity, title: 'Care Network Analysis', desc: 'Visualize complete patient healthcare relationships.' },
            { icon: GitBranch, title: 'Indirect Discovery', desc: 'Find multi-hop medication interaction chains.' },
          ].map((item) => (
            <div key={item.title} className="bg-paper border border-line rounded-sm p-4">
              <div className="w-8 h-8 bg-white border border-line rounded-sm flex items-center justify-center text-teal mb-3">
                <item.icon className="w-4 h-4" />
              </div>
              <div className="font-semibold text-ink text-sm mb-1">{item.title}</div>
              <div className="text-xs text-slate">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Why Graph Database */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center text-white">
            <GitBranch className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Architecture</div>
            <h3 className="text-lg font-display font-semibold text-ink">Why Use a Graph Database?</h3>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          <div className="bg-paper border border-line rounded-sm p-4">
            <div className="font-semibold text-ink mb-2">Traditional Relational Model</div>
            <div className="text-sm text-slate space-y-1">
              <div>Patients Table</div>
              <div>Doctors Table</div>
              <div>Medications Table</div>
              <div>Conditions Table</div>
              <div>Interactions Table</div>
            </div>
            <div className="mt-3 text-xs text-slate">
              Finding indirect relationships requires multiple joins across many tables.
            </div>
          </div>
          <div className="bg-paper border border-line rounded-sm p-4">
            <div className="font-semibold text-ink mb-2">Graph Model</div>
            <div className="text-sm text-slate space-y-1">
              <div>Patient → Doctor</div>
              <div>Doctor → Medication</div>
              <div>Patient → Medication</div>
              <div>Medication → Condition</div>
              <div>Medication → Medication</div>
            </div>
            <div className="mt-3 text-xs text-slate">
              Relationships are stored directly. Graph traversal is significantly more efficient.
            </div>
          </div>
        </div>
      </div>

      {/* Core Entities */}
      <div className="card p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center text-white">
            <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate">Data Model</div>
            <h3 className="text-lg font-display font-semibold text-ink">Core Entities & Relationships</h3>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {[
            { label: 'Patient', desc: 'Represents an individual receiving medical care.', rels: ['TAKES → Medication', 'HAS_CONDITION → Condition', 'VISITED → Doctor'] },
            { label: 'Doctor', desc: 'Represents healthcare providers responsible for treatment.', rels: ['TREATS → Patient', 'PRESCRIBED → Medication'] },
            { label: 'Medication', desc: 'Represents prescribed medications.', rels: ['INTERACTS_WITH → Medication', 'TREATS → Condition'] },
            { label: 'Condition', desc: 'Represents diagnosed medical conditions.', rels: ['TREATED_BY → Medication'] },
          ].map((e) => (
            <div key={e.label} className="bg-paper border border-line rounded-sm p-4">
              <div className="font-semibold text-ink mb-1">{e.label}</div>
              <div className="text-sm text-slate mb-2">{e.desc}</div>
              <div className="text-xs font-mono text-slate space-y-0.5">
                {e.rels.map((r) => (
                  <div key={r}>{r}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default About;

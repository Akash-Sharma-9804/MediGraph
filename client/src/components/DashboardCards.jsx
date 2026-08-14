import React from 'react';
import { Users, Pill, Stethoscope, AlertTriangle } from 'lucide-react';

const DashboardCards = ({ stats }) => {
  if (!stats) return null;

  const cards = [
    { title: 'Total Patients', value: stats.patients, icon: Users },
    { title: 'Total Medications', value: stats.medications, icon: Pill },
    { title: 'Total Doctors', value: stats.doctors, icon: Stethoscope },
    { title: 'Critical Interactions', value: stats.critical, icon: AlertTriangle },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-8">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="card p-4 sm:p-5 animate-slide-up"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal rounded-sm flex items-center justify-center text-white">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-display font-semibold text-ink mb-1">{card.value.toLocaleString()}</div>
            <div className="text-[10px] sm:text-xs font-mono uppercase tracking-[0.18em] text-slate">{card.title}</div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardCards;

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString();
};

export const severityColor = (severity) => {
  switch (severity) {
    case 'Critical': return 'bg-danger/10 text-danger border-danger';
    case 'High': return 'bg-danger/10 text-danger border-danger';
    case 'Moderate': return 'bg-amber/10 text-amber border-amber';
    case 'Low': return 'bg-paper text-slate border-line';
    default: return 'bg-paper text-slate border-line';
  }
};

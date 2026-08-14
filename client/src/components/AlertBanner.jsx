import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';

const icons = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

const styles = {
  error: 'bg-paper text-ink border-danger',
  warning: 'bg-paper text-ink border-amber',
  info: 'bg-paper text-ink border-teal-light',
  success: 'bg-paper text-ink border-teal',
};

const AlertBanner = ({ type = 'error', message, title }) => {
  const Icon = icons[type] || AlertCircle;
  const style = styles[type] || styles.error;

  return (
    <div className={`p-4 border rounded-sm flex items-start gap-3 animate-slide-up ${style}`}>
      <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
      <div>
        {title && <div className="font-semibold text-sm mb-0.5">{title}</div>}
        <div className="text-sm leading-relaxed">{message}</div>
      </div>
    </div>
  );
};

export default AlertBanner;

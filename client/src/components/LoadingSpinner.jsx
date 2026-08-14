import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ size = 'md', message = 'Loading...' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
      <Loader2 className={`${sizes[size]} text-teal animate-spin`} />
      {message && <p className="mt-3 text-sm text-slate font-medium">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;

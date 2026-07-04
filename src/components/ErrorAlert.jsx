import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorAlert = ({ message }) => {
  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3 max-w-md mx-auto">
      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-red-400 text-sm">{message}</p>
        <p className="text-red-400/60 text-xs mt-1">Please try searching for another city</p>
      </div>
    </div>
  );
};

export default ErrorAlert;
import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="w-12 h-12 text-blue-400 animate-spin" />
      <p className="mt-4 text-gray-400">Fetching weather data...</p>
    </div>
  );
};

export default LoadingSpinner;
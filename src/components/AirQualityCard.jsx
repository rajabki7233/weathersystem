import React from 'react';
import { Wind, AlertCircle, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const AirQualityCard = ({ data }) => {
  if (!data || data.fromFallback) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Wind className="w-6 h-6 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-300">Air Quality</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-8 text-gray-500">
          <AlertCircle className="w-12 h-12 mb-2 opacity-50" />
          <p>Air quality data unavailable</p>
        </div>
      </div>
    );
  }

  const getAQIIcon = (category) => {
    if (!category) return <AlertCircle className="w-6 h-6" />;
    const lower = category.toLowerCase();
    if (lower.includes('good')) return <CheckCircle className="w-6 h-6 text-green-400" />;
    if (lower.includes('moderate')) return <AlertTriangle className="w-6 h-6 text-yellow-400" />;
    if (lower.includes('unhealthy')) return <XCircle className="w-6 h-6 text-red-400" />;
    return <AlertCircle className="w-6 h-6" />;
  };

  const getAQIColor = (category) => {
    if (!category) return 'bg-gray-500';
    const lower = category.toLowerCase();
    if (lower.includes('good')) return 'bg-green-400';
    if (lower.includes('moderate')) return 'bg-yellow-400';
    if (lower.includes('unhealthy for sensitive')) return 'bg-orange-400';
    if (lower.includes('unhealthy')) return 'bg-red-400';
    if (lower.includes('very unhealthy')) return 'bg-purple-400';
    if (lower.includes('hazardous')) return 'bg-red-800';
    return 'bg-gray-500';
  };

  return (
    <div className="glass rounded-2xl p-6 hover:scale-[1.01] transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Wind className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Air Quality</h3>
        </div>
        <span className="text-sm text-gray-400">Source: {data.source}</span>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className={`w-20 h-20 rounded-full ${getAQIColor(data.category)} flex items-center justify-center text-2xl font-bold text-white shadow-lg`}>
            {data.aqi ? Math.round(data.aqi) : '?'}
          </div>
          <div className="mt-2 text-sm text-gray-400">AQI</div>
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getAQIIcon(data.category)}
            <span className="text-xl font-semibold text-white">{data.category || 'Unknown'}</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-3">
            {data.pollutants && Object.entries(data.pollutants).map(([key, value]) => (
              <div key={key} className="bg-white/5 rounded-lg px-3 py-1 text-center">
                <div className="text-xs text-gray-400">{key.toUpperCase()}</div>
                <div className="text-sm font-medium text-white">{value !== null ? value.toFixed(1) : 'N/A'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AirQualityCard;
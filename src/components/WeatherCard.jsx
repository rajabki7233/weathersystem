import React from 'react';
import { Thermometer, Droplets, AlertCircle } from 'lucide-react';

const WeatherCard = ({ title, data, icon }) => {
  if (!data || data.fromFallback) {
    return (
      <div className="glass rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-300">{title}</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-8 text-gray-500">
          <AlertCircle className="w-12 h-12 mb-2 opacity-50" />
          <p>Data unavailable</p>
          <p className="text-sm">Service may be down</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 hover:scale-[1.02] transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-300">{title}</h3>
        {data.icon && (
          <img src={data.icon} alt={data.condition} className="w-12 h-12" />
        )}
      </div>

      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          {!data.icon && icon}
        </div>
        <div className="flex-1">
          <div className="text-3xl font-bold text-white">
            {data.temperature !== null ? `${Math.round(data.temperature)}°C` : 'N/A'}
          </div>
          <p className="text-gray-400 capitalize">{data.condition || 'Unknown'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/5">
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <Droplets className="w-4 h-4 text-blue-400" />
          <span>Humidity: {data.humidity !== null ? `${data.humidity}%` : 'N/A'}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <Thermometer className="w-4 h-4 text-orange-400" />
          <span>Source: {data.source || 'Unknown'}</span>
        </div>
      </div>
    </div>
  );
};

export default WeatherCard;
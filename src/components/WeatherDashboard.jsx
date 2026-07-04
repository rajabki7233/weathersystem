import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Cloud, CloudRain, Sun, CloudSnow, RefreshCw } from 'lucide-react';
import SearchBar from './SearchBar';
import WeatherCard from './WeatherCard';
import AirQualityCard from './AirQualityCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorAlert from './ErrorAlert';

// API Keys (get your own free keys from these services)
const API_KEYS = {
  openWeather: 'YOUR_OPENWEATHER_API_KEY',  // Get from: https://openweathermap.org/api
  weatherApi: 'YOUR_WEATHERAPI_API_KEY',    // Get from: https://www.weatherapi.com
  pollutionApi: 'YOUR_POLLUTION_API_KEY',   // Get from: https://openaq.org (free, no key needed)
};

const WeatherDashboard = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [city, setCity] = useState('');

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) {
      toast.error('Please enter a city name');
      return;
    }

    setLoading(true);
    setError(null);
    setCity(cityName);

    try {
      // Fetch from all 3 APIs in parallel
      const [openWeatherData, weatherApiData, pollutionData] = await Promise.allSettled([
        fetchOpenWeather(cityName),
        fetchWeatherAPI(cityName),
        fetchPollutionData(cityName)
      ]);

      const result = {
        openWeather: openWeatherData.status === 'fulfilled' ? openWeatherData.value : null,
        weatherApi: weatherApiData.status === 'fulfilled' ? weatherApiData.value : null,
        pollution: pollutionData.status === 'fulfilled' ? pollutionData.value : null,
        failedServices: [],
        responseTimeMs: 0,
        partialData: false
      };

      // Track failed services
      if (openWeatherData.status === 'rejected') result.failedServices.push('OpenWeather');
      if (weatherApiData.status === 'rejected') result.failedServices.push('WeatherAPI');
      if (pollutionData.status === 'rejected') result.failedServices.push('PollutionAPI');

      const successCount = 3 - result.failedServices.length;
      result.partialData = successCount > 0 && successCount < 3;

      if (successCount === 0) {
        toast.error('All weather services are currently unavailable');
      } else if (result.failedServices.length > 0) {
        toast.success(`Loaded ${successCount}/3 sources`);
      } else {
        toast.success(`Complete weather data for ${cityName}`);
      }

      setWeatherData(result);
    } catch (err) {
      setError('Failed to fetch weather data. Please try again.');
      toast.error('Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  // OpenWeather API
  const fetchOpenWeather = async (city) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEYS.openWeather}&units=metric`;
    const response = await axios.get(url);
    const data = response.data;
    return {
      city: data.name,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      condition: data.weather[0].description,
      icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      source: 'OpenWeather',
      timestamp: Date.now(),
      fromFallback: false
    };
  };

  // WeatherAPI
  const fetchWeatherAPI = async (city) => {
    const url = `https://api.weatherapi.com/v1/current.json?q=${encodeURIComponent(city)}&key=${API_KEYS.weatherApi}`;
    const response = await axios.get(url);
    const data = response.data;
    let iconUrl = data.current.condition.icon;
    if (iconUrl && !iconUrl.startsWith('http')) {
      iconUrl = 'https:' + iconUrl;
    }
    return {
      city: data.location.name,
      temperature: data.current.temp_c,
      humidity: data.current.humidity,
      condition: data.current.condition.text,
      icon: iconUrl,
      source: 'WeatherAPI',
      timestamp: Date.now(),
      fromFallback: false
    };
  };

  // Pollution API (OpenAQ - free, no key needed)
  const fetchPollutionData = async (city) => {
    const url = `https://api.openaq.org/v2/latest?city=${encodeURIComponent(city)}&limit=1`;
    const response = await axios.get(url);
    const data = response.data;
    
    if (!data.results || data.results.length === 0) {
      throw new Error('No pollution data available');
    }

    const result = data.results[0];
    const measurements = result.measurements;
    
    const pollutants = {};
    measurements.forEach(m => {
      pollutants[m.parameter] = m.value;
    });

    const aqi = pollutants.pm25 || 0;
    const category = determineCategory(aqi);
    const color = determineColor(aqi);

    return {
      aqi: aqi,
      category: category,
      color: color,
      pollutants: pollutants,
      source: 'OpenAQ',
      timestamp: Date.now(),
      fromFallback: false
    };
  };

  const determineCategory = (aqi) => {
    if (aqi <= 0) return 'Unknown';
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  };

  const determineColor = (aqi) => {
    if (aqi <= 0) return '#808080';
    if (aqi <= 50) return '#00E400';
    if (aqi <= 100) return '#FFFF00';
    if (aqi <= 150) return '#FF7E00';
    if (aqi <= 200) return '#FF0000';
    if (aqi <= 300) return '#8F3F97';
    return '#7E0023';
  };

  const getWeatherIcon = (condition) => {
    if (!condition) return <Cloud className="w-12 h-12" />;
    const lower = condition.toLowerCase();
    if (lower.includes('rain') || lower.includes('drizzle')) return <CloudRain className="w-12 h-12 text-blue-400" />;
    if (lower.includes('snow')) return <CloudSnow className="w-12 h-12 text-blue-200" />;
    if (lower.includes('clear') || lower.includes('sun')) return <Sun className="w-12 h-12 text-yellow-400" />;
    if (lower.includes('cloud')) return <Cloud className="w-12 h-12 text-gray-300" />;
    return <Cloud className="w-12 h-12" />;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-3 animate-float">
          Weather Dashboard
        </h1>
        <p className="text-gray-400 text-lg">Real-time weather from multiple sources</p>
      </div>

      {/* Search */}
      <div className="flex justify-center mb-8">
        <SearchBar onSearch={fetchWeather} loading={loading} />
      </div>

      {/* Loading State */}
      {loading && <LoadingSpinner />}

      {/* Error State */}
      {error && !loading && <ErrorAlert message={error} />}

      {/* Weather Data */}
      {weatherData && !loading && (
        <div className="space-y-6">
          {/* City Header */}
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white">
              {weatherData.openWeather?.city || weatherData.weatherApi?.city || city}
            </h2>
            {weatherData.partialData && (
              <span className="inline-block mt-2 px-3 py-1 text-xs bg-yellow-500/20 text-yellow-400 rounded-full">
                Partial Data Available
              </span>
            )}
            {weatherData.failedServices?.length > 0 && (
              <div className="mt-2 text-sm text-gray-400">
                <span className="mr-2">⚠️</span>
                Unavailable: {weatherData.failedServices.join(', ')}
              </div>
            )}
          </div>

          {/* Weather Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <WeatherCard
              title="OpenWeather"
              data={weatherData.openWeather}
              icon={getWeatherIcon(weatherData.openWeather?.condition)}
            />
            <WeatherCard
              title="WeatherAPI"
              data={weatherData.weatherApi}
              icon={getWeatherIcon(weatherData.weatherApi?.condition)}
            />
          </div>

          {/* Air Quality */}
          <div className="mt-6">
            <AirQualityCard data={weatherData.pollution} />
          </div>

          {/* Refresh Button */}
          <div className="text-center mt-8">
            <button
              onClick={() => fetchWeather(city)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg transition-all duration-300 text-white border border-white/10"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Data
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!weatherData && !loading && !error && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🌤️</div>
          <h3 className="text-2xl font-semibold text-gray-300 mb-2">Search for a city</h3>
          <p className="text-gray-500">Enter a city name above to get started</p>
        </div>
      )}
    </div>
  );
};

export default WeatherDashboard;
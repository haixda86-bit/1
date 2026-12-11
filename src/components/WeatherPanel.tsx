import React from 'react';
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  Navigation,
  RefreshCw,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { VIETNAM_CITIES, WeatherData, describeWeatherCode } from '../utils/weather';
import { convertSolar2Lunar } from '../utils/lunarCalendar';

interface WeatherPanelProps {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  onUseGeolocation: () => void;
  onRefresh: () => void;
}

export const WeatherGlyph: React.FC<{ code: number; className?: string }> = ({ code, className = 'w-6 h-6' }) => {
  const { kind } = describeWeatherCode(code);
  switch (kind) {
    case 'clear':
      return <Sun className={`${className} text-amber-500`} />;
    case 'partly-cloudy':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-neutral-500 dark:text-neutral-400`} />;
    case 'fog':
      return <CloudFog className={`${className} text-neutral-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-600 dark:text-sky-400`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-600 dark:text-indigo-400`} />;
  }
};

export const WeatherPanel: React.FC<WeatherPanelProps> = ({
  weather,
  loading,
  error,
  selectedCityId,
  onSelectCity,
  onUseGeolocation,
  onRefresh,
}) => {
  const currentDesc = weather ? describeWeatherCode(weather.weatherCode) : null;
  const todayForecast = weather?.daily?.[0];

  return (
    <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-red-700 dark:text-red-500 shrink-0" />
          <label htmlFor="city-select" className="sr-only">
            Chọn tỉnh thành
          </label>
          <select
            id="city-select"
            value={selectedCityId}
            onChange={(e) => onSelectCity(e.target.value)}
            className="bg-transparent text-sm font-semibold text-neutral-900 dark:text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded-md py-1 pr-2 cursor-pointer"
          >
            {selectedCityId === 'gps' && weather && (
              <option value="gps">{weather.cityName} (Vị trí của bạn)</option>
            )}
            {VIETNAM_CITIES.map((city) => (
              <option key={city.id} value={city.id} className="bg-white dark:bg-[#191816]">
                {city.name} · {city.region}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onUseGeolocation}
            title="Lấy thời tiết theo vị trí hiện tại"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap min-h-[36px] cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Vị trí</span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Làm mới thời tiết"
            className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && !weather && (
        <div className="py-6 text-sm text-neutral-600 dark:text-neutral-400">
          Không thể tải dữ liệu thời tiết lúc này ({error}). Vui lòng thử làm mới lại.
        </div>
      )}

      {!weather && loading && (
        <div className="py-8 flex items-center justify-center text-sm text-neutral-500">
          Đang cập nhật thời tiết...
        </div>
      )}

      {weather && (
        <div className="pt-4 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <WeatherGlyph code={weather.weatherCode} className="w-12 h-12" />
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold tracking-tight font-mono-tabular text-neutral-900 dark:text-neutral-50">
                    {weather.temperature}°C
                  </span>
                  {todayForecast && (
                    <span className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
                      {todayForecast.tempMin}° / {todayForecast.tempMax}°
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-0.5">
                  {currentDesc?.label} · Cảm giác như {weather.apparentTemperature}°C
                  {weather.isCached ? ' · Dữ liệu lưu đệm' : ''}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-5 gap-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <div className="flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>Ẩm {weather.humidity}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Gió {weather.windSpeed} km/h</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sunrise className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span className="font-mono-tabular">{todayForecast?.sunrise ?? '05:50'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sunset className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                <span className="font-mono-tabular">{todayForecast?.sunset ?? '17:35'}</span>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast Strip synced with Lunar dates */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {weather.daily.slice(0, 7).map((day, idx) => {
                const [y, m, d] = day.dateStr.split('-').map(Number);
                const dt = new Date(y, m - 1, d);
                const weekdayShort = idx === 0 ? 'Nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][dt.getDay()];
                const lunar = convertSolar2Lunar(d, m, y, 7);
                const isSpecialMoon = lunar.day === 1 || lunar.day === 15;
                return (
                  <div
                    key={day.dateStr}
                    className={`rounded-xl py-2 px-1 transition-colors ${
                      idx === 0
                        ? 'bg-neutral-100 dark:bg-neutral-800/80'
                        : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/40'
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300">{weekdayShort}</div>
                    <div
                      className={`text-[10px] font-mono-tabular mt-0.5 ${
                        isSpecialMoon ? 'text-red-700 dark:text-red-400 font-semibold' : 'text-neutral-400'
                      }`}
                    >
                      {lunar.day}/{lunar.month}
                    </div>
                    <div className="my-1.5 flex justify-center">
                      <WeatherGlyph code={day.weatherCode} className="w-5 h-5" />
                    </div>
                    <div className="text-xs font-semibold font-mono-tabular text-neutral-900 dark:text-neutral-100">
                      {day.tempMax}°
                    </div>
                    <div className="text-[11px] font-mono-tabular text-neutral-400">{day.tempMin}°</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

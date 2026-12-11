export interface VietnamCity {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
}

export interface WeatherForecastDay {
  dateStr: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  precipProb: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  cityId: string;
  cityName: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  isDay: boolean;
  uvIndex: number;
  daily: WeatherForecastDay[];
  fetchedAt: number;
  isCached?: boolean;
}

export const VIETNAM_CITIES: VietnamCity[] = [
  { id: 'hanoi', name: 'Hà Nội', region: 'Miền Bắc', lat: 21.0285, lon: 105.8542 },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', region: 'Miền Nam', lat: 10.8231, lon: 106.6297 },
  { id: 'danang', name: 'Đà Nẵng', region: 'Miền Trung', lat: 16.0544, lon: 108.2022 },
  { id: 'hue', name: 'Huế', region: 'Miền Trung', lat: 16.4637, lon: 107.5909 },
  { id: 'haiphong', name: 'Hải Phòng', region: 'Miền Bắc', lat: 20.8449, lon: 106.6881 },
  { id: 'cantho', name: 'Cần Thơ', region: 'Miền Nam', lat: 10.0452, lon: 105.7469 },
  { id: 'dalat', name: 'Đà Lạt', region: 'Tây Nguyên', lat: 11.9404, lon: 108.4583 },
  { id: 'nhatrang', name: 'Nha Trang', region: 'Miền Trung', lat: 12.2388, lon: 109.1967 },
  { id: 'vungtau', name: 'Vũng Tàu', region: 'Miền Nam', lat: 10.346, lon: 107.0843 },
  { id: 'quynhon', name: 'Quy Nhơn', region: 'Miền Trung', lat: 13.7829, lon: 109.2196 },
  { id: 'sapa', name: 'Sa Pa', region: 'Miền Bắc', lat: 22.3364, lon: 103.8438 },
  { id: 'phuquoc', name: 'Phú Quốc', region: 'Miền Nam', lat: 10.2899, lon: 103.984 },
];

export function describeWeatherCode(code: number): {
  label: string;
  kind: 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'rain' | 'storm';
} {
  if (code === 0) return { label: 'Trời quang', kind: 'clear' };
  if (code === 1 || code === 2) return { label: 'Nắng nhẹ, ít mây', kind: 'partly-cloudy' };
  if (code === 3) return { label: 'Nhiều mây', kind: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Sương mù', kind: 'fog' };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: code >= 63 || code >= 81 ? 'Mưa vừa đến to' : 'Mưa rào nhẹ', kind: 'rain' };
  }
  if ([95, 96, 99].includes(code)) return { label: 'Mưa dông', kind: 'storm' };
  return { label: 'Thời tiết ôn hòa', kind: 'partly-cloudy' };
}

const WEATHER_CACHE_KEY = 'lichviet_weather_cache_v1';

export function getCachedWeather(cityId: string): WeatherData | null {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, WeatherData>;
    return map[cityId] ?? null;
  } catch {
    return null;
  }
}

function saveWeatherCache(data: WeatherData) {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, WeatherData>) : {};
    map[data.cityId] = data;
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export async function fetchWeather(lat: number, lon: number, cityId: string, cityName: string): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
    `&timezone=Asia%2FHo_Chi_Minh&forecast_days=7`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API error');
    const json = await res.json();

    const daily: WeatherForecastDay[] = (json.daily?.time || []).map((dateStr: string, idx: number) => ({
      dateStr,
      tempMax: Math.round(json.daily.temperature_2m_max[idx]),
      tempMin: Math.round(json.daily.temperature_2m_min[idx]),
      weatherCode: json.daily.weather_code[idx],
      precipProb: json.daily.precipitation_probability_max?.[idx] ?? 0,
      sunrise: (json.daily.sunrise?.[idx] || '').split('T')[1] || '05:45',
      sunset: (json.daily.sunset?.[idx] || '').split('T')[1] || '17:45',
    }));

    const data: WeatherData = {
      cityId,
      cityName,
      temperature: Math.round(json.current.temperature_2m),
      apparentTemperature: Math.round(json.current.apparent_temperature),
      humidity: Math.round(json.current.relative_humidity_2m),
      windSpeed: Math.round(json.current.wind_speed_10m),
      weatherCode: json.current.weather_code,
      isDay: Boolean(json.current.is_day),
      uvIndex: Math.round(json.daily?.uv_index_max?.[0] ?? 5),
      daily,
      fetchedAt: Date.now(),
    };
    saveWeatherCache(data);
    return data;
  } catch (err) {
    const cached = getCachedWeather(cityId);
    if (cached) {
      return { ...cached, isCached: true };
    }
    throw err;
  }
}

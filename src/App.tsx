import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  CalendarDays,
  Moon,
  Smartphone,
  Sun,
  WifiOff,
} from 'lucide-react';
import {
  getLunarDetails,
  getUpcomingRamMungMot,
} from './utils/lunarCalendar';
import {
  VIETNAM_CITIES,
  WeatherData,
  fetchWeather,
  getCachedWeather,
} from './utils/weather';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useReminders } from './hooks/useReminders';
import { PWAInstallButton } from './components/PWAInstallButton';
import { DailyCalendarView } from './components/DailyCalendarView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { RemindersView } from './components/RemindersView';
import { StandaloneWidgetView, WidgetStudioView } from './components/WidgetStudioView';

type AppTab = 'today' | 'month' | 'reminders' | 'widget';

const CITY_STORAGE_KEY = 'lichviet_selected_city_v1';
const THEME_STORAGE_KEY = 'lichviet_theme_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (typeof window === 'undefined') return 'today';
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'month' || tab === 'reminders' || tab === 'widget' || tab === 'today') {
      return tab;
    }
    return 'today';
  });

  const [isStandaloneWidget, setIsStandaloneWidget] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('mode') === 'widget';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [selectedCityId, setSelectedCityId] = useState<string>(() => {
    try {
      return localStorage.getItem(CITY_STORAGE_KEY) || 'hanoi';
    } catch {
      return 'hanoi';
    }
  });

  const [customCoords, setCustomCoords] = useState<{ lat: number; lon: number; name: string } | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(() => getCachedWeather(selectedCityId));
  const [weatherLoading, setWeatherLoading] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const reminders = useReminders();

  const loadWeather = useCallback(
    async (cityId: string, gpsCoords?: { lat: number; lon: number; name: string } | null) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        if (cityId === 'gps' && gpsCoords) {
          const data = await fetchWeather(gpsCoords.lat, gpsCoords.lon, 'gps', gpsCoords.name);
          setWeather(data);
        } else {
          const city = VIETNAM_CITIES.find((c) => c.id === cityId) ?? VIETNAM_CITIES[0];
          const data = await fetchWeather(city.lat, city.lon, city.id, city.name);
          setWeather(data);
        }
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Lỗi kết nối');
      } finally {
        setWeatherLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadWeather(selectedCityId, customCoords);
  }, [selectedCityId, customCoords, loadWeather]);

  const handleSelectCity = (cityId: string) => {
    setSelectedCityId(cityId);
    if (cityId !== 'gps') {
      setCustomCoords(null);
      try {
        localStorage.setItem(CITY_STORAGE_KEY, cityId);
      } catch {
        // ignore
      }
    }
  };

  const handleUseGeolocation = () => {
    if (!('geolocation' in navigator)) {
      setWeatherError('Thiết bị không hỗ trợ định vị GPS');
      return;
    }
    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          name: 'Vị trí hiện tại',
        };
        setCustomCoords(coords);
        setSelectedCityId('gps');
      },
      () => {
        setWeatherLoading(false);
        setWeatherError('Không có quyền truy cập vị trí');
      },
      { timeout: 8000 }
    );
  };

  const details = useMemo(() => getLunarDetails(selectedDate), [selectedDate]);
  const todayDetails = useMemo(() => getLunarDetails(new Date()), []);
  const upcomingMoons = useMemo(() => getUpcomingRamMungMot(new Date(), 18), []);

  const handleJumpToDate = (d: Date) => {
    setSelectedDate(d);
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isStandaloneWidget) {
    return (
      <StandaloneWidgetView
        details={todayDetails}
        upcomingMoons={upcomingMoons}
        weather={weather}
        onExitStandalone={() => {
          setIsStandaloneWidget(false);
          if (window.location.search.includes('mode=widget')) {
            window.history.replaceState({}, '', '/');
          }
        }}
      />
    );
  }

  const nextMoon = upcomingMoons[0];

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'today', label: 'Lịch Ngày' },
    { id: 'month', label: 'Lịch Tháng' },
    { id: 'reminders', label: 'Rằm & Mùng 1' },
    { id: 'widget', label: 'Widget' },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-20 md:pb-10">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F9F9F7]/90 dark:bg-[#111110]/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('today');
            }}
            className="font-display text-xl font-bold tracking-tight text-red-700 dark:text-red-500 whitespace-nowrap shrink-0"
          >
            Lịch Việt
          </a>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'border-red-700 text-neutral-900 dark:text-neutral-50 dark:border-red-500'
                      : 'border-transparent text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <PWAInstallButton onOpenWidgetStudio={() => setActiveTab('widget')} />
          </div>
        </div>
      </header>

      {/* Workspace Sub-Toolbar */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <span className="font-semibold text-neutral-900 dark:text-neutral-100">
            Hôm nay: {todayDetails.dayOfWeekName}, {todayDetails.solarDay}/{todayDetails.solarMonth}/{todayDetails.solarYear}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Âm lịch {todayDetails.lunar.day}/{todayDetails.lunar.month} ({todayDetails.canChiDay})
          </span>
          {nextMoon && nextMoon.daysUntil <= 2 && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                className="font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
              >
                {nextMoon.daysUntil === 0
                  ? `Hôm nay là ${nextMoon.kind}`
                  : nextMoon.daysUntil === 1
                  ? `Ngày mai là ${nextMoon.kind}`
                  : `Còn ${nextMoon.daysUntil} ngày tới ${nextMoon.kind}`}
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Ngoại tuyến</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191816] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer min-h-[36px]"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-neutral-600" />}
            <span>{isDark ? 'Sáng' : 'Tối'}</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6">
        {activeTab === 'today' && (
          <DailyCalendarView
            selectedDate={selectedDate}
            details={details}
            upcomingMoons={upcomingMoons}
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            selectedCityId={selectedCityId}
            onSelectCity={handleSelectCity}
            onUseGeolocation={handleUseGeolocation}
            onRefreshWeather={() => void loadWeather(selectedCityId, customCoords)}
            onChangeDate={setSelectedDate}
            onJumpToToday={() => setSelectedDate(new Date())}
            onOpenReminders={() => setActiveTab('reminders')}
            onOpenConverter={() => setActiveTab('month')}
          />
        )}

        {activeTab === 'month' && (
          <MonthlyCalendarView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onViewDayDetails={(d) => {
              setSelectedDate(d);
              setActiveTab('today');
            }}
          />
        )}

        {activeTab === 'reminders' && (
          <RemindersView
            upcomingMoons={upcomingMoons}
            settings={reminders.settings}
            onUpdateSettings={reminders.updateSettings}
            permission={reminders.permission}
            onRequestPermission={reminders.requestPermission}
            onTestNotification={reminders.triggerNotification}
            customEvents={reminders.customEvents}
            onAddCustomEvent={reminders.addCustomEvent}
            onRemoveCustomEvent={reminders.removeCustomEvent}
            onJumpToDate={handleJumpToDate}
          />
        )}

        {activeTab === 'widget' && (
          <WidgetStudioView
            details={todayDetails}
            upcomingMoons={upcomingMoons}
            weather={weather}
            onEnterStandaloneWidget={() => setIsStandaloneWidget(true)}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation (<= 15% combined viewport height) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#191816]/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-4 h-15"
        aria-label="Điều hướng di động"
      >
        {(
          [
            { id: 'today', label: 'Hôm nay', icon: Calendar },
            { id: 'month', label: 'Lịch tháng', icon: CalendarDays },
            { id: 'reminders', label: 'Rằm · Mùng 1', icon: Bell },
            { id: 'widget', label: 'Widget', icon: Smartphone },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
                active
                  ? 'text-red-700 dark:text-red-400 font-semibold'
                  : 'text-neutral-500 dark:text-neutral-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-tight whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

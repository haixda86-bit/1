import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  ImageDown,
  Moon,
  Smartphone,
  Sun,
} from 'lucide-react';
import {
  LunarDetails,
  UpcomingMoonDay,
  getLunarMonthLabel,
} from '../utils/lunarCalendar';
import { WeatherData, describeWeatherCode } from '../utils/weather';
import { WeatherGlyph } from './WeatherPanel';
import { usePWAInstall } from '../hooks/usePWAInstall';

export type WidgetSize = '2x2' | '4x2' | 'lockscreen';
export type WidgetTheme = 'light' | 'crimson' | 'dark';

interface WidgetStudioViewProps {
  details: LunarDetails;
  upcomingMoons: UpcomingMoonDay[];
  weather: WeatherData | null;
  onEnterStandaloneWidget: () => void;
}

export const WidgetStudioView: React.FC<WidgetStudioViewProps> = ({
  details,
  upcomingMoons,
  weather,
  onEnterStandaloneWidget,
}) => {
  const [widgetSize, setWidgetSize] = useState<WidgetSize>('4x2');
  const [widgetTheme, setWidgetTheme] = useState<WidgetTheme>('light');
  const [showWeather, setShowWeather] = useState(true);
  const [showHoangDao, setShowHoangDao] = useState(true);
  const [showMoonCountdown, setShowMoonCountdown] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const nextMoon = upcomingMoons[0];
  const nextGoodHours = details.gioHoangDao
    .filter((g) => g.isHoangDao)
    .slice(0, 3)
    .map((g) => g.chi)
    .join(', ');

  const themeClasses: Record<WidgetTheme, string> = {
    light: 'bg-[#FFFDF9] text-neutral-900 border border-neutral-200/90',
    crimson: 'bg-gradient-to-br from-[#991B1B] to-[#7F1D1D] text-white border border-red-800',
    dark: 'bg-[#171615] text-neutral-100 border border-neutral-800',
  };

  const mutedTextClass: Record<WidgetTheme, string> = {
    light: 'text-neutral-500',
    crimson: 'text-red-100/80',
    dark: 'text-neutral-400',
  };

  const accentTextClass: Record<WidgetTheme, string> = {
    light: 'text-red-700',
    crimson: 'text-amber-200',
    dark: 'text-amber-300',
  };

  const handleDownloadWidgetPNG = () => {
    const canvas = document.createElement('canvas');
    const isSquare = widgetSize === '2x2';
    canvas.width = isSquare ? 720 : 1080;
    canvas.height = isSquare ? 720 : 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    if (widgetTheme === 'crimson') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#991B1B');
      grad.addColorStop(1, '#7F1D1D');
      ctx.fillStyle = grad;
    } else if (widgetTheme === 'dark') {
      ctx.fillStyle = '#171615';
    } else {
      ctx.fillStyle = '#FFFDF9';
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const fg = widgetTheme === 'light' ? '#171717' : '#FFFFFF';
    const muted = widgetTheme === 'light' ? '#737373' : widgetTheme === 'crimson' ? '#FECACA' : '#A3A3A3';
    const accent = widgetTheme === 'light' ? '#B91C1C' : '#FDE68A';

    // Top bar
    ctx.fillStyle = accent;
    ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`LỊCH VIỆT · ${details.dayOfWeekName.toUpperCase()}`, 56, 74);

    // Big Solar Day
    ctx.fillStyle = fg;
    ctx.font = '700 170px Georgia, serif';
    ctx.fillText(String(details.solarDay), 52, 255);

    ctx.fillStyle = muted;
    ctx.font = '500 30px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Tháng ${details.solarMonth}, ${details.solarYear}`, 56, 310);

    // Lunar Info
    const lunarY = isSquare ? 420 : 395;
    ctx.fillStyle = accent;
    ctx.font = '700 38px "Be Vietnam Pro", sans-serif';
    ctx.fillText(
      `Âm lịch: ${details.lunar.day}/${details.lunar.month}${details.lunar.leap ? ' Nhuận' : ''} · ${details.canChiYear}`,
      56,
      lunarY
    );

    ctx.fillStyle = fg;
    ctx.font = '500 28px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Ngày ${details.canChiDay} · ${details.hoangDaoStatus}`, 56, lunarY + 48);

    if (!isSquare) {
      if (showWeather && weather) {
        ctx.fillStyle = fg;
        ctx.font = '700 72px "Be Vietnam Pro", sans-serif';
        ctx.fillText(`${weather.temperature}°C`, 680, 175);
        ctx.fillStyle = muted;
        ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
        ctx.fillText(`${weather.cityName} · ${describeWeatherCode(weather.weatherCode).label}`, 680, 222);
      }
      if (showHoangDao) {
        ctx.fillStyle = muted;
        ctx.font = '500 24px "Be Vietnam Pro", sans-serif';
        ctx.fillText(`Giờ tốt: ${nextGoodHours}`, 680, 295);
      }
      if (showMoonCountdown && nextMoon) {
        ctx.fillStyle = accent;
        ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
        ctx.fillText(
          `${nextMoon.kind}: ${nextMoon.daysUntil === 0 ? 'Hôm nay' : `còn ${nextMoon.daysUntil} ngày`}`,
          680,
          350
        );
      }
    } else if (showMoonCountdown && nextMoon) {
      ctx.fillStyle = muted;
      ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
      ctx.fillText(
        `${nextMoon.kind}: ${nextMoon.daysUntil === 0 ? 'Hôm nay' : `còn ${nextMoon.daysUntil} ngày`}`,
        56,
        640
      );
    }

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `lich-viet-widget-${details.solarDay}-${details.solarMonth}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyWidgetUrl = async () => {
    const widgetUrl = `${window.location.origin}/?mode=widget`;
    try {
      await navigator.clipboard.writeText(widgetUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2500);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 5 cols: Widget Customization & Integration Actions */}
      <div className="lg:col-span-5 space-y-6">
        <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Widget Màn Hình Chính
            </h2>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              Tùy chỉnh giao diện tiện ích Lịch Vạn Niên, ghim ra màn hình chính điện thoại hoặc mở cửa sổ widget nổi.
            </p>
          </div>

          {/* Size Selector */}
          <div>
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Kích thước Widget
            </p>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900">
              {(
                [
                  { id: '2x2', label: 'Nhỏ 2×2' },
                  { id: '4x2', label: 'Rộng 4×2' },
                  { id: 'lockscreen', label: 'Khóa MH' },
                ] as { id: WidgetSize; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setWidgetSize(s.id)}
                  className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    widgetSize === s.id
                      ? 'bg-white dark:bg-[#1C1B19] text-neutral-900 dark:text-neutral-100 shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Theme Selector */}
          <div>
            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              Chất liệu &amp; Màu sắc
            </p>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900">
              {(
                [
                  { id: 'light', label: 'Giấy Dó' },
                  { id: 'crimson', label: 'Sơn Mài' },
                  { id: 'dark', label: 'Mực Tàu' },
                ] as { id: WidgetTheme; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWidgetTheme(t.id)}
                  className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    widgetTheme === t.id
                      ? 'bg-white dark:bg-[#1C1B19] text-neutral-900 dark:text-neutral-100 shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content Toggles */}
          <div className="space-y-2.5 text-sm pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Hiển thị thời tiết địa phương</span>
              <input
                type="checkbox"
                checked={showWeather}
                onChange={(e) => setShowWeather(e.target.checked)}
                className="w-4 h-4 accent-red-700 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Hiển thị Giờ Hoàng Đạo</span>
              <input
                type="checkbox"
                checked={showHoangDao}
                onChange={(e) => setShowHoangDao(e.target.checked)}
                className="w-4 h-4 accent-red-700 cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Đếm ngược Rằm &amp; Mùng 1</span>
              <input
                type="checkbox"
                checked={showMoonCountdown}
                onChange={(e) => setShowMoonCountdown(e.target.checked)}
                className="w-4 h-4 accent-red-700 cursor-pointer"
              />
            </label>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onEnterStandaloneWidget}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors min-h-[44px] cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Mở chế độ Widget Rời</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadWidgetPNG}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 min-h-[42px] cursor-pointer"
              >
                <ImageDown className="w-4 h-4" />
                <span>Tải ảnh Widget</span>
              </button>

              {isInstallable && !isInstalled ? (
                <button
                  type="button"
                  onClick={() => void install()}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 min-h-[42px] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Ghim ra MH chính</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleCopyWidgetUrl()}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold hover:bg-neutral-50 dark:hover:bg-neutral-800 min-h-[42px] cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>{copiedUrl ? 'Đã chép link!' : 'Chép link Widget'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Native Homescreen Guide */}
          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400 space-y-1.5 leading-relaxed">
            <p className="font-semibold text-neutral-800 dark:text-neutral-200">
              Cách đưa Widget ra màn hình chính điện thoại:
            </p>
            <p>
              {isIOS
                ? '• iPhone/iPad: Nhấn Chia sẻ trong Safari → Thêm vào MH chính. Nhấn giữ biểu tượng để mở nhanh Hôm nay, Rằm & Mùng 1 hoặc Widget.'
                : '• Android APK gốc: Dự án đã đóng gói sẵn thư mục android/ với 2 Widget gốc (2×2 & 4×2) và báo thức Rằm/Mùng Một. Mở bằng Android Studio (Build APK) hoặc chạy GitHub Actions để xuất file .apk cài lên máy.'}
            </p>
          </div>
        </section>
      </div>

      {/* Right 7 cols: Interactive Phone Homescreen Preview */}
      <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-8 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
            Xem trước trực tiếp trên màn hình điện thoại
          </h3>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Cập nhật theo ngày thực
          </span>
        </div>

        {/* Simulated Phone Wallpaper Frame */}
        <div className="w-full max-w-[360px] rounded-[2.25rem] p-5 bg-gradient-to-b from-slate-800 via-stone-800 to-neutral-900 shadow-2xl border-4 border-neutral-800 dark:border-neutral-700">
          {/* Status bar */}
          <div className="flex items-center justify-between text-[11px] font-semibold text-white/90 px-2 mb-5">
            <span className="font-mono-tabular">08:30</span>
            <span>Lịch Việt</span>
            <span>5G</span>
          </div>

          {widgetSize === 'lockscreen' ? (
            <div className="py-6 space-y-5 text-center text-white">
              <div>
                <p className="text-xs text-white/75">
                  {details.dayOfWeekName}, {details.solarDay}/{details.solarMonth}
                </p>
                <div className="font-display text-6xl font-bold font-mono-tabular tracking-tight my-1">
                  08:30
                </div>
              </div>

              {/* Lockscreen Inline Widget */}
              <div className={`rounded-2xl p-4 text-left ${themeClasses[widgetTheme]}`}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={`text-xs font-semibold ${accentTextClass[widgetTheme]}`}>
                      Âm lịch {details.lunar.day}/{details.lunar.month} · {details.canChiDay}
                    </p>
                    {showMoonCountdown && nextMoon && (
                      <p className={`text-xs mt-1 ${mutedTextClass[widgetTheme]}`}>
                        {nextMoon.kind}: {nextMoon.daysUntil === 0 ? 'Hôm nay' : `còn ${nextMoon.daysUntil} ngày`}
                      </p>
                    )}
                  </div>
                  {showWeather && weather && (
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 font-bold font-mono-tabular text-lg">
                        <WeatherGlyph code={weather.weatherCode} className="w-5 h-5" />
                        <span>{weather.temperature}°</span>
                      </div>
                      <p className={`text-[10px] ${mutedTextClass[widgetTheme]}`}>{weather.cityName}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="h-32" />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Active Widget */}
              {widgetSize === '2x2' ? (
                <div className="grid grid-cols-2 gap-3.5 items-start">
                  <div className={`rounded-2xl p-4 aspect-square flex flex-col justify-between shadow-lg ${themeClasses[widgetTheme]}`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-bold uppercase ${accentTextClass[widgetTheme]}`}>
                        {details.dayOfWeekName}
                      </span>
                      {showWeather && weather && (
                        <span className="text-xs font-bold font-mono-tabular">{weather.temperature}°</span>
                      )}
                    </div>
                    <div>
                      <div className="font-display text-4xl font-bold font-mono-tabular leading-none">
                        {details.solarDay}
                      </div>
                      <p className={`text-[11px] mt-1 font-medium ${mutedTextClass[widgetTheme]}`}>
                        Tháng {details.solarMonth} · ÂL {details.lunar.day}/{details.lunar.month}
                      </p>
                    </div>
                    {showMoonCountdown && nextMoon && (
                      <p className={`text-[10px] font-semibold truncate ${accentTextClass[widgetTheme]}`}>
                        {nextMoon.kind}: {nextMoon.daysUntil === 0 ? 'Hôm nay' : `${nextMoon.daysUntil} ngày nữa`}
                      </p>
                    )}
                  </div>

                  {/* Companion App Grid */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    {['Tin tức', 'Ghi chú', 'Ảnh', 'Bản đồ'].map((appName) => (
                      <div key={appName} className="flex flex-col items-center gap-1">
                        <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/15" />
                        <span className="text-[10px] text-white/80">{appName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`rounded-2xl p-4 shadow-lg space-y-3 ${themeClasses[widgetTheme]}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-[11px] font-bold uppercase tracking-wide ${accentTextClass[widgetTheme]}`}>
                        {details.dayOfWeekName} · Tháng {details.solarMonth}/{details.solarYear}
                      </p>
                      <div className="flex items-baseline gap-2.5 mt-1">
                        <span className="font-display text-4xl font-bold font-mono-tabular leading-none">
                          {details.solarDay}
                        </span>
                        <span className="text-sm font-semibold">
                          Âm lịch {details.lunar.day}/{details.lunar.month}
                        </span>
                      </div>
                      <p className={`text-xs mt-1 ${mutedTextClass[widgetTheme]}`}>
                        Ngày {details.canChiDay} · {details.hoangDaoStatus}
                      </p>
                    </div>

                    {showWeather && weather && (
                      <div className="text-right shrink-0">
                        <div className="flex items-center justify-end gap-1.5">
                          <WeatherGlyph code={weather.weatherCode} className="w-6 h-6" />
                          <span className="text-2xl font-bold font-mono-tabular">{weather.temperature}°</span>
                        </div>
                        <p className={`text-[11px] mt-0.5 ${mutedTextClass[widgetTheme]}`}>
                          {weather.cityName}
                        </p>
                      </div>
                    )}
                  </div>

                  {(showHoangDao || (showMoonCountdown && nextMoon)) && (
                    <div className={`pt-2.5 border-t ${widgetTheme === 'light' ? 'border-neutral-200/80' : 'border-white/15'} flex items-center justify-between gap-2 text-[11px]`}>
                      {showHoangDao ? (
                        <span className={mutedTextClass[widgetTheme]}>
                          Giờ tốt: {nextGoodHours}
                        </span>
                      ) : (
                        <span />
                      )}
                      {showMoonCountdown && nextMoon && (
                        <span className={`font-semibold ${accentTextClass[widgetTheme]}`}>
                          {nextMoon.kind}: {nextMoon.daysUntil === 0 ? 'Hôm nay' : `${nextMoon.daysUntil} ngày`}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Simulated Home Screen App Icons below widget */}
              <div className="grid grid-cols-4 gap-3 pt-4">
                {[
                  { name: 'Lịch Việt', isApp: true },
                  { name: 'Tin nhắn', isApp: false },
                  { name: 'Ảnh', isApp: false },
                  { name: 'Cài đặt', isApp: false },
                ].map((item) => (
                  <div key={item.name} className="flex flex-col items-center gap-1.5">
                    {item.isApp ? (
                      <img
                        src="/pwa-192x192.png"
                        alt="Lịch Việt App Icon"
                        className="w-12 h-12 rounded-2xl shadow-md"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/15" />
                    )}
                    <span className="text-[10px] text-white/85">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Home Indicator */}
          <div className="mt-6 flex justify-center">
            <div className="w-28 h-1 rounded-full bg-white/40" />
          </div>
        </div>
      </section>
    </div>
  );
};

interface StandaloneWidgetViewProps {
  details: LunarDetails;
  upcomingMoons: UpcomingMoonDay[];
  weather: WeatherData | null;
  onExitStandalone: () => void;
}

export const StandaloneWidgetView: React.FC<StandaloneWidgetViewProps> = ({
  details,
  upcomingMoons,
  weather,
  onExitStandalone,
}) => {
  const nextMoon = upcomingMoons[0];
  const goodHours = details.gioHoangDao.filter((g) => g.isHoangDao).slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#111110] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 shadow-xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
            Lịch Việt · Widget
          </span>
          <button
            type="button"
            onClick={onExitStandalone}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white cursor-pointer py-1 px-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Mở lịch đầy đủ</span>
          </button>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-neutral-600 dark:text-neutral-400">
              {details.dayOfWeekName}, tháng {details.solarMonth}/{details.solarYear}
            </p>
            <div className="font-display text-6xl font-bold font-mono-tabular text-neutral-900 dark:text-neutral-50 leading-none mt-1">
              {details.solarDay}
            </div>
            <p className="mt-2 text-sm font-bold text-red-700 dark:text-red-400">
              Âm lịch: {details.lunar.day} {getLunarMonthLabel(details.lunar.month, details.lunar.leap)}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Ngày {details.canChiDay} · Năm {details.canChiYear} · {details.hoangDaoStatus}
            </p>
          </div>

          {weather && (
            <div className="text-right shrink-0">
              <div className="flex items-center justify-end gap-1.5">
                <WeatherGlyph code={weather.weatherCode} className="w-8 h-8" />
                <span className="text-3xl font-bold font-mono-tabular text-neutral-900 dark:text-neutral-100">
                  {weather.temperature}°
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                {weather.cityName}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                {describeWeatherCode(weather.weatherCode).label}
              </p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-neutral-500 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Giờ Hoàng Đạo
            </span>
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
              {goodHours.map((g) => g.chi).join(', ')}
            </span>
          </div>

          {nextMoon && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-neutral-500 flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-red-700 dark:text-red-400" />
                {nextMoon.kind} kế tiếp
              </span>
              <span className="font-semibold text-red-700 dark:text-red-400 font-mono-tabular">
                {nextMoon.daysUntil === 0
                  ? 'Hôm nay'
                  : `${nextMoon.daysUntil} ngày (${nextMoon.solarDate.getDate()}/${nextMoon.solarDate.getMonth() + 1})`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

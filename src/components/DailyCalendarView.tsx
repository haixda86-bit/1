import React, { useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  LunarDetails,
  UpcomingMoonDay,
  getLunarMonthLabel,
} from '../utils/lunarCalendar';
import { WeatherData } from '../utils/weather';
import { WeatherPanel } from './WeatherPanel';

interface DailyCalendarViewProps {
  selectedDate: Date;
  details: LunarDetails;
  upcomingMoons: UpcomingMoonDay[];
  weather: WeatherData | null;
  weatherLoading: boolean;
  weatherError: string | null;
  selectedCityId: string;
  onSelectCity: (cityId: string) => void;
  onUseGeolocation: () => void;
  onRefreshWeather: () => void;
  onChangeDate: (newDate: Date) => void;
  onJumpToToday: () => void;
  onOpenReminders: () => void;
  onOpenConverter: () => void;
}

export const DailyCalendarView: React.FC<DailyCalendarViewProps> = ({
  selectedDate,
  details,
  upcomingMoons,
  weather,
  weatherLoading,
  weatherError,
  selectedCityId,
  onSelectCity,
  onUseGeolocation,
  onRefreshWeather,
  onChangeDate,
  onJumpToToday,
  onOpenReminders,
  onOpenConverter,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const now = new Date();
  const isToday =
    selectedDate.getDate() === now.getDate() &&
    selectedDate.getMonth() === now.getMonth() &&
    selectedDate.getFullYear() === now.getFullYear();

  const currentHour = now.getHours();
  const currentHourChiIdx = Math.floor(((currentHour + 1) % 24) / 2);

  const stepDay = (delta: number) => {
    const d = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate() + delta);
    onChangeDate(d);
  };

  const nextMoon = upcomingMoons[0];
  const isSpecialMoonDay = details.isRam || details.isMungMot;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN: Traditional Vietnamese Tear-off Block Calendar */}
      <div className="lg:col-span-5 space-y-5">
        <article className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          {/* Seasonal Cultural Illustration */}
          <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
            {!imgFailed ? (
              <img
                src="/src/assets/images/vietnam_bamboo_winter_1796980634446.jpg"
                alt="Tranh thủy mặc tre trúc và hoa đào Lịch Vạn Niên Việt Nam"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-neutral-100 to-stone-200 dark:from-neutral-900 dark:to-neutral-800 flex items-center justify-center">
                <Moon className="w-12 h-12 text-red-700/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between text-white">
              <div>
                <p className="text-xs font-medium text-white/85">
                  Tháng {details.solarMonth} năm {details.solarYear}
                </p>
                <p className="text-sm font-semibold">
                  {details.tietKhi} · {details.hoangDaoStatus}
                </p>
              </div>
              {!isToday && (
                <button
                  type="button"
                  onClick={onJumpToToday}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-md text-white text-xs font-medium hover:bg-white/30 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Hôm nay</span>
                </button>
              )}
            </div>
          </div>

          {/* Tear-off Main Body */}
          <div className="p-6">
            {/* Solar Date Navigation */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => stepDay(-1)}
                aria-label="Ngày hôm trước"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="text-center">
                <p
                  className={`text-sm font-semibold ${
                    details.dayOfWeekIndex === 0
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  {details.dayOfWeekName}
                </p>
                <div
                  className={`font-display text-7xl sm:text-8xl font-bold leading-none tracking-tight my-2 font-mono-tabular ${
                    details.dayOfWeekIndex === 0 || isSpecialMoonDay
                      ? 'text-red-700 dark:text-red-500'
                      : 'text-neutral-900 dark:text-neutral-50'
                  }`}
                >
                  {details.solarDay}
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Dương lịch · {String(details.solarDay).padStart(2, '0')}/{String(details.solarMonth).padStart(2, '0')}/{details.solarYear}
                </p>
              </div>

              <button
                type="button"
                onClick={() => stepDay(1)}
                aria-label="Ngày hôm sau"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Special Event Alert Line (if any) */}
            {details.specialEvents.length > 0 && (
              <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center space-y-1">
                {details.specialEvents.map((ev) => (
                  <p key={ev.title} className="text-sm font-semibold text-red-700 dark:text-red-400">
                    {ev.title}
                  </p>
                ))}
              </div>
            )}

            {/* Lunar Block Section */}
            <div className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-2 gap-4 items-center">
              <div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Âm lịch</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span
                    className={`font-display text-4xl font-bold font-mono-tabular ${
                      isSpecialMoonDay ? 'text-red-700 dark:text-red-400' : 'text-neutral-900 dark:text-neutral-100'
                    }`}
                  >
                    {details.lunar.day}
                  </span>
                  <span className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                    {getLunarMonthLabel(details.lunar.month, details.lunar.leap)}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Năm {details.canChiYear} · {details.lunar.monthLength === 30 ? 'Tháng Đủ (30)' : 'Tháng Thiếu (29)'}
                </p>
              </div>

              <div className="text-right space-y-1 text-xs text-neutral-600 dark:text-neutral-300">
                <p>
                  <span className="text-neutral-400">Ngày:</span>{' '}
                  <strong className="font-semibold text-neutral-900 dark:text-neutral-100">{details.canChiDay}</strong>
                </p>
                <p>
                  <span className="text-neutral-400">Tháng:</span>{' '}
                  <span className="font-medium">{details.canChiMonth}</span>
                </p>
                <p>
                  <span className="text-neutral-400">Giờ hiện tại:</span>{' '}
                  <span className="font-medium">{details.canChiHour}</span>
                </p>
              </div>
            </div>

            {/* Vietnamese Proverb */}
            <blockquote className="mt-6 pt-5 border-t border-neutral-100 dark:border-neutral-800">
              <p className="text-sm italic text-neutral-700 dark:text-neutral-300 leading-relaxed">
                “{details.proverb.text}”
              </p>
              <footer className="mt-1.5 text-xs text-neutral-400">— {details.proverb.source}</footer>
            </blockquote>

            {/* Quick Actions */}
            <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onOpenConverter}
                className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:text-red-700 dark:hover:text-red-400 transition-colors cursor-pointer py-1.5"
              >
                Đổi ngày Âm - Dương &rarr;
              </button>
              <button
                type="button"
                onClick={onOpenReminders}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer py-1.5"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Lịch nhắc Rằm &amp; Mùng 1</span>
              </button>
            </div>
          </div>
        </article>

        {/* Next Rằm / Mùng Một Countdown Card */}
        {nextMoon && (
          <div className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Nhắc nhở chu kỳ trăng kế tiếp
              </p>
              <p className="mt-1 text-base font-bold text-neutral-900 dark:text-neutral-100 truncate">
                {nextMoon.festivalName ? `${nextMoon.kind} · ${nextMoon.festivalName}` : `${nextMoon.kind} ${getLunarMonthLabel(nextMoon.lunarMonth, nextMoon.isLeapMonth)}`}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
                Dương lịch {String(nextMoon.solarDate.getDate()).padStart(2, '0')}/{String(nextMoon.solarDate.getMonth() + 1).padStart(2, '0')}/{nextMoon.solarDate.getFullYear()} · {nextMoon.canChiDay}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenReminders}
              className="shrink-0 text-right px-3.5 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 transition-colors cursor-pointer"
            >
              <div className="text-xl font-bold font-mono-tabular leading-tight">
                {nextMoon.daysUntil === 0 ? 'Hôm nay' : `${nextMoon.daysUntil} ngày`}
              </div>
              <div className="text-[11px] font-medium">
                {nextMoon.daysUntil === 0 ? 'Thắp hương' : 'Còn lại'}
              </div>
            </button>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN: Live Weather + Detailed Vietnamese Lunar Almanac */}
      <div className="lg:col-span-7 space-y-6">
        <WeatherPanel
          weather={weather}
          loading={weatherLoading}
          error={weatherError}
          selectedCityId={selectedCityId}
          onSelectCity={onSelectCity}
          onUseGeolocation={onUseGeolocation}
          onRefresh={onRefreshWeather}
        />

        {/* Detailed Lunar Almanac */}
        <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Âm lịch chi tiết &amp; Vận trình ngày
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              <span className={details.hoangDaoStatus === 'Hoàng Đạo' ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-semibold'}>
                Ngày {details.hoangDaoStatus}
              </span>
              <span aria-hidden="true"> · </span>
              <span>Sao {details.hoangDaoStar}</span>
              <span aria-hidden="true"> · </span>
              <span>Trực {details.truc.name} ({details.truc.quality})</span>
            </p>
          </div>

          {/* Core Almanac Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
            <div className="space-y-2.5">
              <div className="flex justify-between gap-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800/70">
                <span className="text-neutral-500 dark:text-neutral-400">Ngũ hành nạp âm</span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100 text-right">{details.napAm}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800/70">
                <span className="text-neutral-500 dark:text-neutral-400">Tiết khí</span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100 text-right">
                  {details.tietKhi} · còn {details.daysToNextTietKhi} ngày tới {details.nextTietKhi}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800/70">
                <span className="text-neutral-500 dark:text-neutral-400">Nhị thập bát tú</span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100 text-right">
                  Sao {details.sao28.name} · {details.sao28.quality}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between gap-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800/70">
                <span className="text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-red-700 dark:text-red-400" />
                  Hỷ Thần
                </span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">{details.huongXuatHanh.hyThan}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800/70">
                <span className="text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Tài Thần
                </span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100">{details.huongXuatHanh.taiThan}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-neutral-100 dark:border-neutral-800/70">
                <span className="text-neutral-500 dark:text-neutral-400">Tuổi xung khắc</span>
                <span className="font-medium text-neutral-900 dark:text-neutral-100 text-right">
                  {details.tuoiXung.join(', ')}
                </span>
              </div>
            </div>
          </div>

          {/* Việc nên làm / Kiêng kỵ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div>
              <h3 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                Việc nên làm · {details.truc.desc}
              </h3>
              <ul className="space-y-1.5 text-sm text-neutral-700 dark:text-neutral-300">
                {details.viecNenLam.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold" aria-hidden="true">+</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2">
                Việc cần kiêng kỵ
                {details.isSpecialLunarTaboo ? ` · ${details.isSpecialLunarTaboo}` : ''}
              </h3>
              <ul className="space-y-1.5 text-sm text-neutral-700 dark:text-neutral-300">
                {details.viecKiengKy.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-red-600 dark:text-red-400 font-bold" aria-hidden="true">−</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 12 Giờ Hoàng Đạo / Hắc Đạo */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-red-700 dark:text-red-400" />
                <span>Giờ Hoàng Đạo trong ngày</span>
              </h3>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Đỏ / Sáng là Giờ Tốt
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {details.gioHoangDao.map((g, idx) => {
                const isCurrentHour = isToday && idx === currentHourChiIdx;
                return (
                  <div
                    key={g.chi}
                    className={`rounded-xl px-3 py-2.5 border transition-colors ${
                      g.isHoangDao
                        ? 'border-amber-200/90 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-neutral-200/70 dark:border-neutral-800 bg-neutral-50/40 dark:bg-neutral-900/30 opacity-75'
                    } ${isCurrentHour ? 'ring-2 ring-red-600 dark:ring-red-500 opacity-100' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1">
                        {g.isHoangDao ? (
                          <Sun className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        ) : (
                          <Moon className="w-3 h-3 text-neutral-400" />
                        )}
                        Giờ {g.chi}
                      </span>
                      <span
                        className={`text-[10px] font-semibold ${
                          g.isHoangDao ? 'text-amber-700 dark:text-amber-300' : 'text-neutral-500'
                        }`}
                      >
                        {g.isHoangDao ? 'Hoàng đạo' : 'Hắc đạo'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] font-mono-tabular text-neutral-600 dark:text-neutral-400">
                      {g.timeRange}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

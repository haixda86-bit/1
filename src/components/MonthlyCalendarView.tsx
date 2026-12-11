import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, ChevronLeft, ChevronRight, Moon, RotateCcw, Sun } from 'lucide-react';
import {
  LunarDetails,
  convertLunar2Solar,
  convertSolar2Lunar,
  getLunarDetails,
  getLunarMonthLabel,
} from '../utils/lunarCalendar';

interface MonthlyCalendarViewProps {
  selectedDate: Date;
  onSelectDate: (d: Date) => void;
  onViewDayDetails: (d: Date) => void;
}

type DayFilter = 'all' | 'hoang-dao' | 'ram-mung1' | 'tot-viec-lon';

export const MonthlyCalendarView: React.FC<MonthlyCalendarViewProps> = ({
  selectedDate,
  onSelectDate,
  onViewDayDetails,
}) => {
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth() + 1); // 1..12
  const [filter, setFilter] = useState<DayFilter>('all');

  // Bidirectional converter state
  const [convMode, setConvMode] = useState<'solar2lunar' | 'lunar2solar'>('solar2lunar');
  const [convDay, setConvDay] = useState(selectedDate.getDate());
  const [convMonth, setConvMonth] = useState(selectedDate.getMonth() + 1);
  const [convYear, setConvYear] = useState(selectedDate.getFullYear());
  const [convLeap, setConvLeap] = useState(false);

  const today = new Date();

  const daysInMonth = useMemo(() => {
    const totalDays = new Date(viewYear, viewMonth, 0).getDate();
    // Monday = 0 ... Sunday = 6
    const firstWeekday = (new Date(viewYear, viewMonth - 1, 1).getDay() + 6) % 7;

    const cells: { date: Date; details: LunarDetails; inCurrentMonth: boolean }[] = [];

    // Previous month trailing days
    for (let i = firstWeekday - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, -i);
      cells.push({ date: d, details: getLunarDetails(d), inCurrentMonth: false });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(viewYear, viewMonth - 1, day);
      cells.push({ date: d, details: getLunarDetails(d), inCurrentMonth: true });
    }

    // Trailing days to complete 6 rows or 5 rows cleanly
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      for (let i = 1; i <= needed; i++) {
        const d = new Date(viewYear, viewMonth, i);
        cells.push({ date: d, details: getLunarDetails(d), inCurrentMonth: false });
      }
    }

    return cells;
  }, [viewYear, viewMonth]);

  const stepMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth() + 1);
  };

  const jumpToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth() + 1);
    onSelectDate(now);
  };

  const selectedDetails = useMemo(() => getLunarDetails(selectedDate), [selectedDate]);

  // Converter calculation
  const converterResult = useMemo(() => {
    if (convDay < 1 || convDay > 31 || convMonth < 1 || convMonth > 12 || convYear < 1900 || convYear > 2100) {
      return { error: 'Vui lòng nhập ngày hợp lệ (1900–2100).' };
    }
    if (convMode === 'solar2lunar') {
      const maxD = new Date(convYear, convMonth, 0).getDate();
      const safeD = Math.min(convDay, maxD);
      const l = convertSolar2Lunar(safeD, convMonth, convYear, 7);
      const dt = new Date(convYear, convMonth - 1, safeD);
      return {
        targetDate: dt,
        primaryLabel: `${l.day}/${l.month}${l.leap ? ' (Nhuận)' : ''}/${l.year} Âm lịch`,
        secondaryLabel: `${getLunarMonthLabel(l.month, l.leap)} · Năm ${getLunarDetails(dt).canChiYear}`,
      };
    } else {
      const safeD = Math.min(convDay, 30);
      const res = convertLunar2Solar(safeD, convMonth, convYear, convLeap, 7);
      if (!res) {
        return { error: `Tháng ${convMonth} năm ${convYear} không có tháng nhuận hoặc ngày không tồn tại.` };
      }
      const [sd, sm, sy] = res;
      const dt = new Date(sy, sm - 1, sd);
      return {
        targetDate: dt,
        primaryLabel: `${String(sd).padStart(2, '0')}/${String(sm).padStart(2, '0')}/${sy} Dương lịch`,
        secondaryLabel: `${getLunarDetails(dt).dayOfWeekName} · Ngày ${getLunarDetails(dt).canChiDay}`,
      };
    }
  }, [convMode, convDay, convMonth, convYear, convLeap]);

  const matchesFilter = (details: LunarDetails) => {
    if (filter === 'all') return true;
    if (filter === 'hoang-dao') return details.hoangDaoStatus === 'Hoàng Đạo';
    if (filter === 'ram-mung1') return details.isRam || details.isMungMot;
    if (filter === 'tot-viec-lon') {
      return (
        details.hoangDaoStatus === 'Hoàng Đạo' &&
        details.truc.quality === 'Tốt' &&
        !details.isSpecialLunarTaboo
      );
    }
    return true;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Monthly Grid (8 cols) */}
      <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-4 sm:p-6">
        {/* Header & Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              aria-label="Tháng trước"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-100 px-2 whitespace-nowrap">
              Tháng {viewMonth}, {viewYear}
            </h2>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              aria-label="Tháng sau"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={jumpToday}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 whitespace-nowrap min-h-[38px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Về hôm nay</span>
          </button>
        </div>

        {/* Auspicious Filter Segmented Controls */}
        <div className="py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'hoang-dao', label: 'Hoàng Đạo' },
                { id: 'ram-mung1', label: 'Rằm & Mùng 1' },
                { id: 'tot-viec-lon', label: 'Ngày đại cát' },
              ] as { id: DayFilter; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === item.id
                    ? 'bg-white dark:bg-[#1C1B19] text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Chấm đỏ: Rằm / Mùng 1 · Sao vàng: Ngày Hoàng Đạo
          </p>
        </div>

        {/* Weekday Header */}
        <div className="grid grid-cols-7 gap-1.5 mt-2 text-center text-xs font-semibold text-neutral-500 dark:text-neutral-400 pb-2">
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w, idx) => (
            <div key={w} className={idx >= 5 ? 'text-red-700 dark:text-red-400' : ''}>
              {w}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {daysInMonth.map(({ date, details, inCurrentMonth }) => {
            const isSelected =
              date.getDate() === selectedDate.getDate() &&
              date.getMonth() === selectedDate.getMonth() &&
              date.getFullYear() === selectedDate.getFullYear();

            const isTodayCell =
              date.getDate() === today.getDate() &&
              date.getMonth() === today.getMonth() &&
              date.getFullYear() === today.getFullYear();

            const isSunday = date.getDay() === 0;
            const isSpecialMoon = details.isRam || details.isMungMot;
            const isHoangDao = details.hoangDaoStatus === 'Hoàng Đạo';
            const dimmed = filter !== 'all' && !matchesFilter(details);

            const lunarText =
              details.lunar.day === 1
                ? `${details.lunar.day}/${details.lunar.month}${details.lunar.leap ? 'N' : ''}`
                : `${details.lunar.day}`;

            return (
              <button
                key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`}
                type="button"
                onClick={() => onSelectDate(date)}
                className={`relative min-h-[64px] sm:min-h-[76px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? 'border-red-700 bg-red-50/70 dark:bg-red-950/30 dark:border-red-500'
                    : isTodayCell
                    ? 'border-neutral-900 dark:border-neutral-300 bg-neutral-50 dark:bg-neutral-800/50'
                    : 'border-neutral-100 dark:border-neutral-800/80 hover:border-neutral-300 dark:hover:border-neutral-700'
                } ${!inCurrentMonth ? 'opacity-35' : ''} ${dimmed && inCurrentMonth ? 'opacity-30' : ''}`}
              >
                <div className="flex items-start justify-between w-full">
                  <span
                    className={`text-sm sm:text-base font-bold font-mono-tabular leading-none ${
                      isSunday || isSpecialMoon
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-neutral-900 dark:text-neutral-100'
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  <span className="flex items-center gap-0.5">
                    {isHoangDao && (
                      <Sun className="w-3 h-3 text-amber-500" aria-label="Ngày Hoàng Đạo" />
                    )}
                    {isSpecialMoon && (
                      <Moon className="w-3 h-3 text-red-700 dark:text-red-400" aria-label="Rằm hoặc Mùng Một" />
                    )}
                  </span>
                </div>

                <div className="flex items-end justify-between w-full mt-1">
                  <span
                    className={`text-[11px] font-mono-tabular leading-none ${
                      isSpecialMoon
                        ? 'text-red-700 dark:text-red-400 font-semibold'
                        : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    {lunarText}
                  </span>
                  {details.specialEvents.some((e) => e.type !== 'ram-mung1') && (
                    <span className="hidden sm:inline-block text-[10px] text-red-700 dark:text-red-400 truncate max-w-[60%]">
                      Lễ
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right Column (4 cols): Selected Summary + Solar/Lunar Converter */}
      <div className="lg:col-span-4 space-y-6">
        {/* Selected Date Preview */}
        <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
              {selectedDetails.dayOfWeekName}, {selectedDetails.solarDay}/{selectedDetails.solarMonth}/{selectedDetails.solarYear}
            </h3>
            <span className="text-xs font-semibold text-red-700 dark:text-red-400">
              {selectedDetails.hoangDaoStatus}
            </span>
          </div>

          <div className="text-sm space-y-1.5 text-neutral-700 dark:text-neutral-300">
            <p>
              Âm lịch: <strong className="text-neutral-900 dark:text-neutral-100">{selectedDetails.lunar.day}/{selectedDetails.lunar.month}{selectedDetails.lunar.leap ? ' Nhuận' : ''}</strong> · {selectedDetails.canChiYear}
            </p>
            <p>
              Ngày {selectedDetails.canChiDay} · Tháng {selectedDetails.canChiMonth}
            </p>
            <p>
              Trực {selectedDetails.truc.name} ({selectedDetails.truc.quality}) · Tiết {selectedDetails.tietKhi}
            </p>
            {selectedDetails.specialEvents.length > 0 && (
              <p className="text-red-700 dark:text-red-400 font-medium pt-1">
                {selectedDetails.specialEvents.map((e) => e.title).join(' · ')}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onViewDayDetails(selectedDate)}
            className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer min-h-[42px]"
          >
            Xem chi tiết giờ Hoàng Đạo &amp; Thời tiết
          </button>
        </section>

        {/* Bidirectional Lunar-Solar Converter */}
        <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
              Đổi ngày Âm - Dương
            </h3>
            <button
              type="button"
              onClick={() => setConvMode((m) => (m === 'solar2lunar' ? 'lunar2solar' : 'solar2lunar'))}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{convMode === 'solar2lunar' ? 'Dương → Âm' : 'Âm → Dương'}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] text-neutral-500 mb-1">Ngày</label>
              <input
                type="number"
                min={1}
                max={31}
                value={convDay}
                onChange={(e) => setConvDay(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-transparent px-2.5 py-2 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
            <div>
              <label className="block text-[11px] text-neutral-500 mb-1">Tháng</label>
              <input
                type="number"
                min={1}
                max={12}
                value={convMonth}
                onChange={(e) => setConvMonth(Number(e.target.value) || 1)}
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-transparent px-2.5 py-2 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
            <div>
              <label className="block text-[11px] text-neutral-500 mb-1">Năm</label>
              <input
                type="number"
                min={1900}
                max={2100}
                value={convYear}
                onChange={(e) => setConvYear(Number(e.target.value) || 2026)}
                className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-transparent px-2.5 py-2 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-red-600"
              />
            </div>
          </div>

          {convMode === 'lunar2solar' && (
            <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={convLeap}
                onChange={(e) => setConvLeap(e.target.checked)}
                className="rounded border-neutral-300 text-red-700 focus:ring-red-600"
              />
              <span>Tháng nhuận</span>
            </label>
          )}

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800">
            {'error' in converterResult && converterResult.error ? (
              <p className="text-xs text-red-600 dark:text-red-400">{converterResult.error}</p>
            ) : (
              <div className="space-y-2">
                <p className="text-base font-bold text-neutral-900 dark:text-neutral-100 font-mono-tabular">
                  {converterResult.primaryLabel}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {converterResult.secondaryLabel}
                </p>
                {converterResult.targetDate && (
                  <button
                    type="button"
                    onClick={() => {
                      const d = converterResult.targetDate!;
                      setViewYear(d.getFullYear());
                      setViewMonth(d.getMonth() + 1);
                      onSelectDate(d);
                    }}
                    className="text-xs font-semibold text-red-700 dark:text-red-400 hover:underline cursor-pointer pt-1"
                  >
                    Chọn ngày này trên lịch &rarr;
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

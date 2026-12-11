import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Moon,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  UpcomingMoonDay,
  convertLunar2Solar,
  generateRamMungMotICS,
  getLunarMonthLabel,
} from '../utils/lunarCalendar';
import { CustomLunarEvent, ReminderSettings } from '../hooks/useReminders';

interface RemindersViewProps {
  upcomingMoons: UpcomingMoonDay[];
  settings: ReminderSettings;
  onUpdateSettings: (patch: Partial<ReminderSettings>) => void;
  permission: NotificationPermission;
  onRequestPermission: () => Promise<NotificationPermission>;
  onTestNotification: (title: string, body: string) => Promise<boolean>;
  customEvents: CustomLunarEvent[];
  onAddCustomEvent: (ev: Omit<CustomLunarEvent, 'id'>) => void;
  onRemoveCustomEvent: (id: string) => void;
  onJumpToDate: (d: Date) => void;
}

export const RemindersView: React.FC<RemindersViewProps> = ({
  upcomingMoons,
  settings,
  onUpdateSettings,
  permission,
  onRequestPermission,
  onTestNotification,
  customEvents,
  onAddCustomEvent,
  onRemoveCustomEvent,
  onJumpToDate,
}) => {
  const [moonFilter, setMoonFilter] = useState<'all' | 'ram' | 'mung1'>('all');
  const [testMessage, setTestMessage] = useState<string | null>(null);

  // New custom event form
  const [evTitle, setEvTitle] = useState('');
  const [evDay, setEvDay] = useState(15);
  const [evMonth, setEvMonth] = useState(1);
  const [evIsLunar, setEvIsLunar] = useState(true);

  const filteredMoons = useMemo(() => {
    if (moonFilter === 'ram') return upcomingMoons.filter((m) => m.lunarDay === 15);
    if (moonFilter === 'mung1') return upcomingMoons.filter((m) => m.lunarDay === 1);
    return upcomingMoons;
  }, [upcomingMoons, moonFilter]);

  const handleEnableNotifications = async () => {
    const res = await onRequestPermission();
    if (res === 'granted') {
      const next = upcomingMoons[0];
      await onTestNotification(
        'Đã bật nhắc nhở Rằm & Mùng Một',
        next
          ? `Ngày tới: ${next.kind} vào ${next.solarDate.getDate()}/${next.solarDate.getMonth() + 1}`
          : 'Lịch Việt sẽ nhắc bạn trước và đúng ngày Rằm, Mùng Một.'
      );
      setTestMessage('Đã kích hoạt thông báo thành công.');
    } else if (res === 'denied') {
      setTestMessage('Trình duyệt đang chặn quyền thông báo. Bạn vẫn có thể tải lịch .ics bên dưới để nhận chuông báo trên điện thoại.');
    }
  };

  const handleSendTest = async () => {
    const next = upcomingMoons[0];
    const ok = await onTestNotification(
      `Nhắc nhở Lịch Việt · ${next?.kind ?? 'Ngày Rằm'}`,
      next
        ? `Còn ${next.daysUntil} ngày tới ${next.kind} ${getLunarMonthLabel(next.lunarMonth, next.isLeapMonth)} (${next.solarDate.getDate()}/${next.solarDate.getMonth() + 1} DL)`
        : 'Thông báo thử nghiệm hoạt động bình thường.'
    );
    setTestMessage(ok ? 'Đã gửi thông báo thử nghiệm!' : 'Vui lòng cấp quyền thông báo trước khi thử.');
  };

  const handleDownloadICS = () => {
    const ics = generateRamMungMotICS(upcomingMoons, settings.remindDayBefore, settings.remindHour);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nhac-nho-ram-mung-mot-lich-viet.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    onAddCustomEvent({
      title: evTitle.trim(),
      day: Math.min(31, Math.max(1, evDay)),
      month: Math.min(12, Math.max(1, evMonth)),
      isLunar: evIsLunar,
      repeatYearly: true,
    });
    setEvTitle('');
  };

  const resolveNextOccurrence = (ev: CustomLunarEvent): Date | null => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    for (let y = now.getFullYear(); y <= now.getFullYear() + 2; y++) {
      if (!ev.isLunar) {
        const d = new Date(y, ev.month - 1, Math.min(ev.day, new Date(y, ev.month, 0).getDate()));
        if (d >= todayStart) return d;
      } else {
        const res = convertLunar2Solar(Math.min(ev.day, 30), ev.month, y, false, 7);
        if (res) {
          const d = new Date(res[2], res[1] - 1, res[0]);
          if (d >= todayStart) return d;
        }
      }
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 5 cols: Notification Settings + ICS Export + Custom Events */}
      <div className="lg:col-span-5 space-y-6">
        <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-neutral-100">
                Cài đặt nhắc Rằm &amp; Mùng 1
              </h2>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Tự động nhắc trước 1 ngày và sáng ngày Sóc (Mùng 1), ngày Vọng (15 Âm lịch).
              </p>
            </div>
            <BellRing className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-1" />
          </div>

          {/* Browser Notification CTA */}
          <div className="rounded-xl bg-neutral-50 dark:bg-neutral-900/70 border border-neutral-200/70 dark:border-neutral-800 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                Thông báo trình duyệt / PWA
              </span>
              <span
                className={`font-semibold ${
                  permission === 'granted'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : permission === 'denied'
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {permission === 'granted' ? 'Đã bật' : permission === 'denied' ? 'Bị chặn' : 'Chưa bật'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {permission !== 'granted' ? (
                <button
                  type="button"
                  onClick={() => void handleEnableNotifications()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors min-h-[40px] cursor-pointer"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Bật thông báo ngay</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSendTest()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:opacity-90 transition-opacity min-h-[40px] cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Gửi thông báo thử</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleDownloadICS}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-white dark:hover:bg-neutral-800 transition-colors min-h-[40px] cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Đồng bộ Lịch (.ics)</span>
              </button>
            </div>

            {testMessage && (
              <p className="text-xs text-neutral-600 dark:text-neutral-400">{testMessage}</p>
            )}
          </div>

          {/* Toggles */}
          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Nhắc ngày Mùng Một (01 ÂL)</span>
              <input
                type="checkbox"
                checked={settings.remindMungMot}
                onChange={(e) => onUpdateSettings({ remindMungMot: e.target.checked })}
                className="w-4 h-4 accent-red-700 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Nhắc ngày Rằm (15 ÂL)</span>
              <input
                type="checkbox"
                checked={settings.remindRam}
                onChange={(e) => onUpdateSettings({ remindRam: e.target.checked })}
                className="w-4 h-4 accent-red-700 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Báo trước 1 ngày (Chuẩn bị lễ)</span>
              <input
                type="checkbox"
                checked={settings.remindDayBefore}
                onChange={(e) => onUpdateSettings({ remindDayBefore: e.target.checked })}
                className="w-4 h-4 accent-red-700 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="text-neutral-800 dark:text-neutral-200">Báo đúng sáng ngày lễ</span>
              <input
                type="checkbox"
                checked={settings.remindOnDay}
                onChange={(e) => onUpdateSettings({ remindOnDay: e.target.checked })}
                className="w-4 h-4 accent-red-700 rounded cursor-pointer"
              />
            </label>
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
              <label htmlFor="remind-hour" className="text-neutral-800 dark:text-neutral-200">
                Giờ nhắc buổi sáng
              </label>
              <select
                id="remind-hour"
                value={settings.remindHour}
                onChange={(e) => onUpdateSettings({ remindHour: Number(e.target.value) })}
                className="rounded-lg border border-neutral-200 dark:border-neutral-700 bg-transparent px-3 py-1.5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                {[5, 6, 7, 8, 9, 10, 18, 19, 20].map((h) => (
                  <option key={h} value={h} className="bg-white dark:bg-[#191816]">
                    {String(h).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Custom Lunar / Solar Anniversaries */}
        <section className="rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
            Ngày Giỗ &amp; Sự kiện cá nhân
          </h3>

          <form onSubmit={handleAddEvent} className="space-y-3">
            <input
              type="text"
              placeholder="Ví dụ: Giỗ Ông Nội, Sinh nhật mẹ..."
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-transparent px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
            />
            <div className="grid grid-cols-3 gap-2 items-end">
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Ngày</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={evDay}
                  onChange={(e) => setEvDay(Number(e.target.value) || 1)}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-transparent px-2.5 py-2 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Tháng</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={evMonth}
                  onChange={(e) => setEvMonth(Number(e.target.value) || 1)}
                  className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-transparent px-2.5 py-2 text-sm font-mono-tabular"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800 min-h-[38px] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Lưu</span>
              </button>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-700 dark:text-neutral-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={evIsLunar}
                  onChange={() => setEvIsLunar(true)}
                  className="accent-red-700"
                />
                <span>Theo Âm lịch</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={!evIsLunar}
                  onChange={() => setEvIsLunar(false)}
                  className="accent-red-700"
                />
                <span>Theo Dương lịch</span>
              </label>
            </div>
          </form>

          {customEvents.length === 0 ? (
            <p className="text-xs text-neutral-500 dark:text-neutral-400 pt-2">
              Chưa có sự kiện cá nhân nào. Thêm ngày giỗ hoặc sinh nhật âm lịch để Lịch Việt tự quy đổi sang Dương lịch mỗi năm.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-100 dark:divide-neutral-800 pt-2">
              {customEvents.map((ev) => {
                const nextSolar = resolveNextOccurrence(ev);
                return (
                  <li key={ev.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular">
                        {ev.day}/{ev.month} {ev.isLunar ? 'Âm lịch' : 'Dương lịch'}
                        {nextSolar ? ` · Sắp tới: ${nextSolar.getDate()}/${nextSolar.getMonth() + 1}/${nextSolar.getFullYear()}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {nextSolar && (
                        <button
                          type="button"
                          onClick={() => onJumpToDate(nextSolar)}
                          className="px-2.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 hover:underline cursor-pointer"
                        >
                          Xem
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemoveCustomEvent(ev.id)}
                        aria-label={`Xóa ${ev.title}`}
                        className="p-2 text-neutral-400 hover:text-red-600 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Right 7 cols: Full Year Upcoming Rằm & Mùng Một Timeline */}
      <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#191816] border border-neutral-200 dark:border-neutral-800 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Lịch Ngày Rằm &amp; Mùng Một sắp tới
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              Nhấn vào từng ngày để xem Giờ Hoàng Đạo và chi tiết Âm lịch
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'mung1', label: 'Mùng Một' },
                { id: 'ram', label: 'Ngày Rằm' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMoonFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  moonFilter === tab.id
                    ? 'bg-white dark:bg-[#1C1B19] text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800 mt-2">
          {filteredMoons.map((item) => {
            const isTodayItem = item.daysUntil === 0;
            const isTomorrow = item.daysUntil === 1;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpToDate(item.solarDate)}
                className="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm font-mono-tabular ${
                      item.lunarDay === 15
                        ? 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-400'
                        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    <Moon className="w-4 h-4 mr-0.5" />
                    {item.lunarDay}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">
                      {item.festivalName
                        ? `${item.kind} · ${item.festivalName}`
                        : `${item.kind} ${getLunarMonthLabel(item.lunarMonth, item.isLeapMonth)}`}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono-tabular mt-0.5">
                      Dương lịch {String(item.solarDate.getDate()).padStart(2, '0')}/{String(item.solarDate.getMonth() + 1).padStart(2, '0')}/{item.solarDate.getFullYear()} · Ngày {item.canChiDay}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span
                    className={`text-xs font-semibold font-mono-tabular ${
                      isTodayItem || isTomorrow
                        ? 'text-red-700 dark:text-red-400'
                        : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {isTodayItem ? 'Hôm nay' : isTomorrow ? 'Ngày mai' : `Còn ${item.daysUntil} ngày`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

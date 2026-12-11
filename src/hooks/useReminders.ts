import { useCallback, useEffect, useState } from 'react';
import { getUpcomingRamMungMot } from '../utils/lunarCalendar';

export interface ReminderSettings {
  enabled: boolean;
  remindOnDay: boolean;
  remindDayBefore: boolean;
  remindHour: number; // 0..23
  remindMinute: number; // 0..59
  remindMungMot: boolean;
  remindRam: boolean;
}

export interface CustomLunarEvent {
  id: string;
  title: string;
  day: number;
  month: number;
  isLunar: boolean;
  repeatYearly: boolean;
  note?: string;
}

const SETTINGS_KEY = 'lichviet_reminder_settings_v1';
const CUSTOM_EVENTS_KEY = 'lichviet_custom_events_v1';
const LAST_NOTIFIED_KEY = 'lichviet_last_notified_v1';

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: true,
  remindOnDay: true,
  remindDayBefore: true,
  remindHour: 7,
  remindMinute: 0,
  remindMungMot: true,
  remindRam: true,
};

export function useReminders() {
  const [settings, setSettings] = useState<ReminderSettings>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [customEvents, setCustomEvents] = useState<CustomLunarEvent[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_EVENTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const updateSettings = useCallback((patch: Partial<ReminderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const addCustomEvent = useCallback((event: Omit<CustomLunarEvent, 'id'>) => {
    const newEvent: CustomLunarEvent = {
      ...event,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setCustomEvents((prev) => {
      const next = [newEvent, ...prev];
      try {
        localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const removeCustomEvent = useCallback((id: string) => {
    setCustomEvents((prev) => {
      const next = prev.filter((e) => e.id !== id);
      try {
        localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const triggerNotification = useCallback(async (title: string, body: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;

    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && reg.showNotification) {
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: 'lich-viet-ram-mung1',
          });
          return true;
        }
      }
      new Notification(title, {
        body,
        icon: '/pwa-192x192.png',
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied' as NotificationPermission;
    }
    const res = await Notification.requestPermission();
    setPermission(res);
    return res;
  }, []);

  // Periodic background check while app is open
  useEffect(() => {
    if (!settings.enabled || permission !== 'granted') return;

    const checkAndNotify = () => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const targetMinutes = settings.remindHour * 60 + settings.remindMinute;

      if (currentMinutes < targetMinutes) return;

      const upcoming = getUpcomingRamMungMot(now, 4);
      const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

      for (const item of upcoming) {
        if (item.kind === 'Mùng Một' && !settings.remindMungMot) continue;
        if (item.kind === 'Ngày Rằm' && !settings.remindRam) continue;

        const shouldNotifyToday = item.daysUntil === 0 && settings.remindOnDay;
        const shouldNotifyTomorrow = item.daysUntil === 1 && settings.remindDayBefore;

        if (!shouldNotifyToday && !shouldNotifyTomorrow) continue;

        const notifyTag = `${todayKey}-${item.id}-${shouldNotifyToday ? 'today' : 'before'}`;
        try {
          const last = localStorage.getItem(LAST_NOTIFIED_KEY);
          if (last === notifyTag) continue;
          localStorage.setItem(LAST_NOTIFIED_KEY, notifyTag);
        } catch {
          // ignore
        }

        const title = shouldNotifyToday
          ? `Hôm nay là ${item.kind}`
          : `Nhắc nhở: Ngày mai là ${item.kind}`;
        const body = `${item.festivalName ? item.festivalName + ' · ' : ''}Âm lịch ${item.lunarDay}/${item.lunarMonth} · Ngày ${item.canChiDay}`;
        void triggerNotification(title, body);
        break;
      }
    };

    checkAndNotify();
    const timer = window.setInterval(checkAndNotify, 60_000);
    return () => window.clearInterval(timer);
  }, [settings, permission, triggerNotification]);

  return {
    settings,
    updateSettings,
    customEvents,
    addCustomEvent,
    removeCustomEvent,
    permission,
    requestPermission,
    triggerNotification,
  };
}

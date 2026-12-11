package vn.lichviet.vannien;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import java.util.Calendar;

public class RamMungMotReceiver extends BroadcastReceiver {

    private static final String CHANNEL_ID = "lich_viet_ram_mung1";
    private static final int NOTIFICATION_ID = 1015;

    @Override
    public void onReceive(Context context, Intent intent) {
        LichVietSmallWidgetProvider.refreshAll(context);
        LichVietWideWidgetProvider.refreshAll(context);

        Calendar today = Calendar.getInstance();
        LunarCalendarHelper.LunarInfo todayInfo = LunarCalendarHelper.getInfoForCalendar(today);

        Calendar tomorrow = (Calendar) today.clone();
        tomorrow.add(Calendar.DAY_OF_MONTH, 1);
        LunarCalendarHelper.LunarInfo tomorrowInfo = LunarCalendarHelper.getInfoForCalendar(tomorrow);

        String title = null;
        String body = null;

        if (todayInfo.lunarDay == 1 || todayInfo.lunarDay == 15) {
            String kind = todayInfo.lunarDay == 1 ? "Mùng Một" : "Ngày Rằm";
            title = "Hôm nay là " + kind + " (" + todayInfo.lunarDay + "/" + todayInfo.lunarMonth + " ÂL)";
            body = "Ngày " + todayInfo.canChiDay + " · " + todayInfo.hoangDaoStatus + " · Giờ tốt: " + todayInfo.goodHoursSummary;
        } else if (tomorrowInfo.lunarDay == 1 || tomorrowInfo.lunarDay == 15) {
            String kind = tomorrowInfo.lunarDay == 1 ? "Mùng Một" : "Ngày Rằm";
            title = "Nhắc nhở: Ngày mai là " + kind;
            body = "Ngày mai " + tomorrowInfo.solarDay + "/" + tomorrowInfo.solarMonth + " là " + tomorrowInfo.lunarDay + "/" + tomorrowInfo.lunarMonth + " Âm lịch.";
        }

        if (title != null) {
            showNotification(context, title, body);
        }
    }

    private void showNotification(Context context, String title, String body) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Nhắc nhở Rằm & Mùng Một",
                    NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Thông báo vào ngày Rằm (15 ÂL) và Mùng Một (01 ÂL)");
            manager.createNotificationChannel(channel);
        }

        Intent openIntent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 0, openIntent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(pendingIntent);

        manager.notify(NOTIFICATION_ID, builder.build());
    }

    public static void scheduleDailyAlarm(Context context) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return;

        Intent intent = new Intent(context, RamMungMotReceiver.class);
        PendingIntent pendingIntent = PendingIntent.getBroadcast(
                context, 2001, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 7);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_MONTH, 1);
        }

        alarmManager.setInexactRepeating(
                AlarmManager.RTC_WAKEUP,
                cal.getTimeInMillis(),
                AlarmManager.INTERVAL_DAY,
                pendingIntent
        );
    }
}

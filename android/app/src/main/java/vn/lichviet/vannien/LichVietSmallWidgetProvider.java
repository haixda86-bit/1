package vn.lichviet.vannien;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import java.util.Calendar;

public class LichVietSmallWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void refreshAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, LichVietSmallWidgetProvider.class));
        for (int id : ids) {
            updateWidget(context, mgr, id);
        }
    }

    static void updateWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        LunarCalendarHelper.LunarInfo info = LunarCalendarHelper.getInfoForCalendar(Calendar.getInstance());
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lich_viet_small);

        views.setTextViewText(R.id.widget_small_weekday, info.dayOfWeekName);
        views.setTextViewText(R.id.widget_small_solar_day, String.valueOf(info.solarDay));
        views.setTextViewText(
                R.id.widget_small_solar_month,
                "Tháng " + info.solarMonth + "/" + info.solarYear
        );
        views.setTextViewText(
                R.id.widget_small_lunar,
                "ÂL: " + info.lunarDay + "/" + info.lunarMonth + (info.isLeap ? "N" : "") + " · " + info.canChiDay
        );

        String moonText = info.nextMoonDaysUntil == 0
                ? "Hôm nay là " + info.nextMoonKind
                : info.nextMoonKind + ": còn " + info.nextMoonDaysUntil + " ngày";
        views.setTextViewText(R.id.widget_small_moon, moonText);

        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_small_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}

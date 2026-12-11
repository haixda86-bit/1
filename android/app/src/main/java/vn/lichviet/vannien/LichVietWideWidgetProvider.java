package vn.lichviet.vannien;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Calendar;
import java.util.concurrent.Executors;

public class LichVietWideWidgetProvider extends AppWidgetProvider {

    private static final String PREFS = "lich_viet_widget_weather";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
        fetchWeatherAsync(context);
    }

    public static void refreshAll(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(context, LichVietWideWidgetProvider.class));
        for (int id : ids) {
            updateWidget(context, mgr, id);
        }
        if (ids.length > 0) {
            fetchWeatherAsync(context);
        }
    }

    static void updateWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        LunarCalendarHelper.LunarInfo info = LunarCalendarHelper.getInfoForCalendar(Calendar.getInstance());
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lich_viet_wide);

        views.setTextViewText(
                R.id.widget_wide_header,
                info.dayOfWeekName + " · Tháng " + info.solarMonth + "/" + info.solarYear
        );
        views.setTextViewText(R.id.widget_wide_solar_day, String.valueOf(info.solarDay));
        views.setTextViewText(
                R.id.widget_wide_lunar_date,
                "Âm lịch " + info.lunarDay + "/" + info.lunarMonth + (info.isLeap ? " Nhuận" : "")
        );
        views.setTextViewText(
                R.id.widget_wide_canchi,
                "Ngày " + info.canChiDay + " · " + info.hoangDaoStatus
        );
        views.setTextViewText(
                R.id.widget_wide_hours,
                "Giờ tốt: " + info.goodHoursSummary
        );

        String moonText = info.nextMoonDaysUntil == 0
                ? "Hôm nay là " + info.nextMoonKind
                : info.nextMoonKind + ": còn " + info.nextMoonDaysUntil + " ngày";
        views.setTextViewText(R.id.widget_wide_moon, moonText);

        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String temp = prefs.getString("temp", "--°C");
        String city = prefs.getString("city", "Hà Nội");
        views.setTextViewText(R.id.widget_wide_temp, temp);
        views.setTextViewText(R.id.widget_wide_city, city);

        Intent intent = new Intent(context, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
                context, 1, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_wide_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static void fetchWeatherAsync(Context context) {
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                URL url = new URL("https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542&current=temperature_2m&timezone=Asia%2FHo_Chi_Minh");
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setConnectTimeout(5000);
                conn.setReadTimeout(5000);
                if (conn.getResponseCode() == 200) {
                    BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = reader.readLine()) != null) sb.append(line);
                    reader.close();

                    JSONObject json = new JSONObject(sb.toString());
                    int temp = (int) Math.round(json.getJSONObject("current").getDouble("temperature_2m"));
                    context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                            .edit()
                            .putString("temp", temp + "°C")
                            .putString("city", "Hà Nội")
                            .apply();

                    AppWidgetManager mgr = AppWidgetManager.getInstance(context);
                    int[] ids = mgr.getAppWidgetIds(new ComponentName(context, LichVietWideWidgetProvider.class));
                    for (int id : ids) {
                        updateWidget(context, mgr, id);
                    }
                }
                conn.disconnect();
            } catch (Exception ignored) {
                // Keep cached weather on offline devices
            }
        });
    }
}

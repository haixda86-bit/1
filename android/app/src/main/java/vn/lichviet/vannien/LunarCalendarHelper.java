package vn.lichviet.vannien;

import java.util.Calendar;

public class LunarCalendarHelper {

    public static class LunarInfo {
        public final int solarDay;
        public final int solarMonth;
        public final int solarYear;
        public final String dayOfWeekName;
        public final int lunarDay;
        public final int lunarMonth;
        public final int lunarYear;
        public final boolean isLeap;
        public final int jd;
        public final String canChiDay;
        public final String canChiYear;
        public final String hoangDaoStatus;
        public final String goodHoursSummary;
        public final String nextMoonKind;
        public final int nextMoonDaysUntil;

        public LunarInfo(
                int solarDay, int solarMonth, int solarYear, String dayOfWeekName,
                int lunarDay, int lunarMonth, int lunarYear, boolean isLeap, int jd,
                String canChiDay, String canChiYear, String hoangDaoStatus,
                String goodHoursSummary, String nextMoonKind, int nextMoonDaysUntil) {
            this.solarDay = solarDay;
            this.solarMonth = solarMonth;
            this.solarYear = solarYear;
            this.dayOfWeekName = dayOfWeekName;
            this.lunarDay = lunarDay;
            this.lunarMonth = lunarMonth;
            this.lunarYear = lunarYear;
            this.isLeap = isLeap;
            this.jd = jd;
            this.canChiDay = canChiDay;
            this.canChiYear = canChiYear;
            this.hoangDaoStatus = hoangDaoStatus;
            this.goodHoursSummary = goodHoursSummary;
            this.nextMoonKind = nextMoonKind;
            this.nextMoonDaysUntil = nextMoonDaysUntil;
        }
    }

    private static final double PI = Math.PI;
    private static final String[] CAN = {"Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"};
    private static final String[] CHI = {"Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"};
    private static final String[] DAY_OF_WEEK = {"", "Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"};
    private static final int[] THANH_LONG_START_CHI = {0, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10};
    private static final boolean[] NGOC_HAP_GOOD = {true, true, false, false, true, true, false, true, false, false, true, false};
    private static final int[][] HOANG_DAO_HOURS = {
            {0, 1, 3, 6, 8, 9},
            {2, 3, 5, 8, 10, 11},
            {0, 1, 4, 5, 7, 10},
            {0, 2, 3, 6, 7, 9},
            {2, 4, 5, 8, 9, 11},
            {1, 4, 6, 7, 10, 11},
            {0, 1, 3, 6, 8, 9},
            {2, 3, 5, 8, 10, 11},
            {0, 1, 4, 5, 7, 10},
            {0, 2, 3, 6, 7, 9},
            {2, 4, 5, 8, 9, 11},
            {1, 4, 6, 7, 10, 11}
    };

    public static int jdFromDate(int dd, int mm, int yy) {
        int a = (14 - mm) / 12;
        int y = yy + 4800 - a;
        int m = mm + 12 * a - 3;
        int jd = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045;
        if (jd < 2299161) {
            jd = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - 32083;
        }
        return jd;
    }

    private static double newMoon(int k) {
        double T = k / 1236.85;
        double T2 = T * T;
        double T3 = T2 * T;
        double dr = PI / 180.0;
        double Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
        Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
        double M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
        double Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
        double F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
        double C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
        C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
        C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
        C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
        C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
        C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
        C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
        double deltat;
        if (T < -11) {
            deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
        } else {
            deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
        }
        return Jd1 + C1 - deltat;
    }

    private static int getNewMoonDay(int k, int timeZone) {
        return (int) Math.floor(newMoon(k) + 0.5 + timeZone / 24.0);
    }

    private static int getSunLongitude(int dayNumber, int timeZone) {
        double T = (dayNumber - 0.5 - timeZone / 24.0 - 2451545.0) / 36525.0;
        double T2 = T * T;
        double dr = PI / 180.0;
        double M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
        double L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
        double DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
        DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
        double L = L0 + DL;
        L = L - 360.0 * Math.floor(L / 360.0);
        return (int) Math.floor(L / 30.0);
    }

    private static int getLunarMonth11(int yy, int timeZone) {
        int off = jdFromDate(31, 12, yy) - 2415021;
        int k = (int) Math.floor(off / 29.530588853);
        int nm = getNewMoonDay(k, timeZone);
        int sunLong = getSunLongitude(nm, timeZone);
        if (sunLong >= 9) {
            nm = getNewMoonDay(k - 1, timeZone);
        }
        return nm;
    }

    private static int getLeapMonthOffset(int a11, int timeZone) {
        int k = (int) Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
        int last;
        int i = 1;
        int arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
        do {
            last = arc;
            i++;
            arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
        } while (arc != last && i < 14);
        return i - 1;
    }

    public static int[] convertSolar2Lunar(int dd, int mm, int yy, int timeZone) {
        int dayNumber = jdFromDate(dd, mm, yy);
        int k = (int) Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
        int monthStart = getNewMoonDay(k + 1, timeZone);
        if (monthStart > dayNumber) {
            monthStart = getNewMoonDay(k, timeZone);
        }
        int a11 = getLunarMonth11(yy, timeZone);
        int b11 = a11;
        int lunarYear;
        if (a11 >= monthStart) {
            lunarYear = yy;
            a11 = getLunarMonth11(yy - 1, timeZone);
        } else {
            lunarYear = yy + 1;
            b11 = getLunarMonth11(yy + 1, timeZone);
        }
        int lunarDay = dayNumber - monthStart + 1;
        int diff = (monthStart - a11) / 29;
        int lunarLeap = 0;
        int lunarMonth = diff + 11;
        if (b11 - a11 > 365) {
            int leapMonthDiff = getLeapMonthOffset(a11, timeZone);
            if (diff >= leapMonthDiff) {
                lunarMonth = diff + 10;
                if (diff == leapMonthDiff) {
                    lunarLeap = 1;
                }
            }
        }
        if (lunarMonth > 12) {
            lunarMonth -= 12;
        }
        if (lunarMonth >= 11 && diff < 4) {
            lunarYear -= 1;
        }
        return new int[]{lunarDay, lunarMonth, lunarYear, lunarLeap, dayNumber};
    }

    public static LunarInfo getInfoForCalendar(Calendar cal) {
        int dd = cal.get(Calendar.DAY_OF_MONTH);
        int mm = cal.get(Calendar.MONTH) + 1;
        int yy = cal.get(Calendar.YEAR);
        String dayOfWeekName = DAY_OF_WEEK[cal.get(Calendar.DAY_OF_WEEK)];

        int[] l = convertSolar2Lunar(dd, mm, yy, 7);
        int lunarDay = l[0];
        int lunarMonth = l[1];
        int lunarYear = l[2];
        boolean isLeap = l[3] == 1;
        int jd = l[4];

        int dayCanIdx = (jd + 9) % 10;
        int dayChiIdx = (jd + 1) % 12;
        String canChiDay = CAN[dayCanIdx] + " " + CHI[dayChiIdx];
        String canChiYear = CAN[(lunarYear + 6) % 10] + " " + CHI[(lunarYear + 8) % 12];

        int thanhLongChi = THANH_LONG_START_CHI[lunarMonth];
        int ngocHapIdx = (dayChiIdx - thanhLongChi + 12) % 12;
        String hoangDaoStatus = NGOC_HAP_GOOD[ngocHapIdx] ? "Ngày Hoàng Đạo" : "Ngày Hắc Đạo";

        int[] goodHrs = HOANG_DAO_HOURS[dayChiIdx];
        StringBuilder hrs = new StringBuilder();
        for (int i = 0; i < 4 && i < goodHrs.length; i++) {
            if (i > 0) hrs.append(", ");
            hrs.append(CHI[goodHrs[i]]);
        }

        // Find next Rằm or Mùng Một within 32 days
        String nextMoonKind = "Ngày Rằm";
        int nextMoonDays = 0;
        Calendar scan = (Calendar) cal.clone();
        for (int offset = 0; offset <= 35; offset++) {
            int[] scanL = convertSolar2Lunar(
                    scan.get(Calendar.DAY_OF_MONTH),
                    scan.get(Calendar.MONTH) + 1,
                    scan.get(Calendar.YEAR),
                    7
            );
            if (scanL[0] == 1 || scanL[0] == 15) {
                nextMoonKind = scanL[0] == 1 ? "Mùng Một" : "Ngày Rằm";
                nextMoonDays = offset;
                break;
            }
            scan.add(Calendar.DAY_OF_MONTH, 1);
        }

        return new LunarInfo(
                dd, mm, yy, dayOfWeekName,
                lunarDay, lunarMonth, lunarYear, isLeap, jd,
                canChiDay, canChiYear, hoangDaoStatus, hrs.toString(),
                nextMoonKind, nextMoonDays
        );
    }
}

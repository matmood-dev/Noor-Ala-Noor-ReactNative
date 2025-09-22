// utils/getPrayerTimes.ts
// Reads from local JSON files (no network needed)

export type PrayerMode = "shia" | "sunni";

interface PrayerTimesOptions {
  mode?: PrayerMode;
  date?: Date;          // optional (defaults to today, device local time)
}

type ShiaTimes = { Fajr: string; Shorooq: string; Dhuhr: string; Maghrib: string };
type SunniTimes = { Fajr: string; Shorooq: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string };
export type PrayerTimes = ShiaTimes | SunniTimes;

// ✅ Static imports — Metro bundles JSON automatically
import shiaData from "../data/PrayerTimes/prayer_shia.json";
import sunniData from "../data/PrayerTimes/prayer_sunni.json";

type ShiaJson = {
  meta?: { name?: string; timezone?: string; notes?: string };
  // allow extra fields like Day, hijry, ahkam, monasabat, layali...
  days: Record<string, ShiaTimes & { [k: string]: any }>;
};

type SunniJson = {
  meta?: { name?: string; timezone?: string; notes?: string };
  days: Record<string, SunniTimes & { [k: string]: any }>;
};

function toISODate(d: Date) {
  // Use device local date; if you prefer a fixed tz (e.g., Asia/Bahrain),
  // pass a precomputed Date in options instead.
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function getPrayerTimes(opts: PrayerTimesOptions = {}): Promise<PrayerTimes> {
  const { mode = "shia", date = new Date() } = opts;

  const data = (mode === "shia" ? (shiaData as ShiaJson) : (sunniData as SunniJson));
  const today = toISODate(date);

  const day = data.days[today] || data.days["default"];
  if (!day) {
    // If neither the specific date nor a "default" exists, return safe placeholders
    return mode === "shia"
      ? { Fajr: "--:--", Shorooq: "--:--", Dhuhr: "--:--", Maghrib: "--:--" }
      : { Fajr: "--:--", Shorooq: "--:--", Dhuhr: "--:--", Asr: "--:--", Maghrib: "--:--", Isha: "--:--" };
  }

  // Narrow to the keys you actually show (protect against extra fields)
  if (mode === "shia") {
    const { Fajr, Shorooq, Dhuhr, Maghrib } = day as ShiaTimes;
    return { Fajr, Shorooq, Dhuhr, Maghrib };
  } else {
    const { Fajr, Shorooq, Dhuhr, Asr, Maghrib, Isha } = day as SunniTimes;
    return { Fajr, Shorooq, Dhuhr, Asr, Maghrib, Isha };
  }
}

// ---------- NEW: getPrayerDay returns times + extra day info ----------
export type PrayerDayInfo = {
  dayName?: string;    // e.g. "الاثنين"
  hijri?: string;      // e.g. "9 ربيع الأول 1447"
  ahkam?: string;      // e.g. "يورث قصر العمر"
  monasabat?: string;  // e.g. "وفاة الامام الحسن العسكري ع"
  layali?: boolean;    // true/false
  meta?: { name?: string; timezone?: string; notes?: string };
};

export async function getPrayerDay(opts: PrayerTimesOptions = {}): Promise<{ times: PrayerTimes; info: PrayerDayInfo }> {
  const { mode = "shia", date = new Date() } = opts;

  const data = (mode === "shia" ? (shiaData as ShiaJson) : (sunniData as SunniJson));
  const today = toISODate(date);
  const day = data.days[today] || data.days["default"] || {};

  const meta = data.meta || {};
  const info: PrayerDayInfo = {
    dayName: (day as any).Day,
    hijri: (day as any).hijry,
    ahkam: (day as any).ahkam,
    monasabat: (day as any).monasabat,
    layali: typeof (day as any).layali === "boolean" ? Boolean((day as any).layali) : undefined,
    meta,
  };

  // Reuse existing selection logic to produce times subset
  const times = await getPrayerTimes({ mode, date });

  return { times, info };
}

// screens/PrayerTimeScreen.tsx
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from "react-native";
import Headers from "../components/HomeScreen/Header";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { MapPin } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { useFocusEffect } from "@react-navigation/native";

import AppText from "../components/AppText";
import { useAppTheme } from "../hooks/useAppTheme";
import { type PrayerTimes, getPrayerDay } from "../utils/getPrayerTimes";
import { usePrayerMode } from "../hooks/usePrayerMode";

// ---- Keys per mode ----
type ShiaKey = "Fajr" | "Shorooq" | "Dhuhr" | "Maghrib";
type SunniKey = "Fajr" | "Shorooq" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
type AnyKey = ShiaKey | SunniKey;

const ORDER_SHIA: ShiaKey[] = ["Fajr", "Shorooq", "Dhuhr", "Maghrib"];
const ORDER_SUNNI: SunniKey[] = [
  "Fajr",
  "Shorooq",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
];

// Arabic labels
const LABELS_SHIA: Record<ShiaKey, string> = {
  Fajr: "الفجر",
  Shorooq: "الشروق",
  Dhuhr: "الظهرين",
  Maghrib: "العشائين",
};
const LABELS_SUNNI: Record<SunniKey, string> = {
  Fajr: "الفجر",
  Shorooq: "الشروق",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

// Icons
const ICONS: Partial<
  Record<
    AnyKey,
    "wb-sunny" | "brightness-high" | "brightness-low" | "nights-stay"
  >
> = {
  Fajr: "wb-sunny",
  Shorooq: "brightness-high",
  Dhuhr: "brightness-high",
  Asr: "brightness-low",
  Maghrib: "brightness-low",
  Isha: "nights-stay",
};

// ---------- Safe helpers ----------
function isValidHHMM(v?: string): v is string {
  return typeof v === "string" && /^\d{1,2}:\d{2}$/.test(v);
}
function toMinSafe(hhmm?: string): number | null {
  if (!isValidHHMM(hhmm)) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}
function timeToDateTodaySafe(hhmm?: string): Date | null {
  if (!isValidHHMM(hhmm)) return null;
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
}
function formatCountdown(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export default function PrayerTimeScreen() {
  const { colors, dark } = useAppTheme();
  const { mode, ready, refresh } = usePrayerMode("shia");

  // dark-aware highlight tokens
  const highlightTone = dark ? "#FFC107" : "#FFA500"; // text & icons
  const highlightBg = dark ? "rgba(255, 193, 7, 0.16)" : "#ffe6bf"; // bg glow
  const highlightBorder = dark
    ? "rgba(255, 193, 7, 0.55)"
    : "rgba(255,165,0,0.35)";

  const [times, setTimes] = useState<PrayerTimes | null>(null);
  const [dayName, setDayName] = useState<string | undefined>();
  const [hijri, setHijri] = useState<string | undefined>();
  const [ahkam, setAhkam] = useState<string | undefined>();
  const [monasabat, setMonasabat] = useState<string | undefined>(); // NEW
  const [layali, setLayali] = useState<boolean | undefined>();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<null | string>(null);
  const [nextPrayer, setNextPrayer] = useState<AnyKey | null>(null);
  const [nextPrayerEta, setNextPrayerEta] = useState<string>("");
  const [city, setCity] = useState<string | null>(null);

  const ORDER = useMemo<AnyKey[]>(
    () => (mode === "shia" ? ORDER_SHIA : ORDER_SUNNI),
    [mode]
  );
  const LABELS = useMemo(
    () =>
      mode === "shia"
        ? (LABELS_SHIA as Record<AnyKey, string>)
        : (LABELS_SUNNI as Record<AnyKey, string>),
    [mode]
  );

  // Refresh prayer mode from storage on focus
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // fetch data (safe)
  const load = useCallback(async () => {
    if (!ready) return;
    setError(null);
    try {
      const { times: t, info } = await getPrayerDay({ mode });
      setTimes(t);
      setDayName(info.dayName);
      setHijri(info.hijri);
      setAhkam(info.ahkam);
      setMonasabat(info.monasabat); // NEW
      setLayali(info.layali);

      // Optional city/country (non-blocking)
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const { coords } = await Location.getCurrentPositionAsync({});
          const [place] = await Location.reverseGeocodeAsync(coords);
          const cityName = place?.city || place?.subregion || place?.region;
          const countryName = place?.country;
          if (cityName && countryName) setCity(`${cityName}، ${countryName}`);
        }
      } catch {
        // ignore location errors
      }

      // Build list of valid keys only (exist + HH:MM)
      const ORDER_AVAILABLE = ORDER.filter((key) =>
        isValidHHMM((t as Record<string, string>)[key])
      );
      if (ORDER_AVAILABLE.length === 0) {
        setNextPrayer(null);
        return;
      }

      // Next prayer (mode-aware, safe)
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      const prayerTimesInMinutes = ORDER_AVAILABLE.map((key) => ({
        key,
        minutes: toMinSafe((t as Record<string, string>)[key]),
      }))
        .filter((p): p is { key: AnyKey; minutes: number } => p.minutes != null)
        .sort((a, b) => a.minutes - b.minutes);

      let upcoming: AnyKey | null =
        prayerTimesInMinutes.find((p) => p.minutes > currentMinutes)?.key ??
        null;

      if (!upcoming) upcoming = ORDER_AVAILABLE[0];
      setNextPrayer(upcoming);
    } catch (e) {
      console.error("Prayer times error:", e);
      setError("تعذر الحصول على مواقيت الصلاة حالياً. حاول لاحقاً.");
    }
  }, [mode, ready, ORDER]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  // pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  // live countdown to next prayer (safe)
  const tickRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (!times || !nextPrayer) return;

    const nextTimeStr = (times as Record<string, string>)[nextPrayer];
    const base = timeToDateTodaySafe(nextTimeStr);
    if (!base) {
      setNextPrayerEta("");
      return;
    }

    let target = base;
    if (target.getTime() <= Date.now()) {
      target = new Date(target.getTime() + 24 * 60 * 60 * 1000);
    }

    const update = () => {
      const diff = target.getTime() - Date.now();
      setNextPrayerEta(formatCountdown(diff));
    };

    update();
    tickRef.current = setInterval(update, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, [times, nextPrayer]);

  // pretty text for layali
  const layaliText = useMemo(() => {
    if (layali === undefined) return undefined;
    return layali
      ? "ليلة مباركة (مناسبة للزواج)"
      : "ليلة نحس (غير مناسبة للزواج)";
  }, [layali]);

  return (
    <LinearGradient
      colors={dark ? [colors.background, colors.card] : ["#fdfcfb", "#f3e7d9"]}
      style={{ flex: 1 }}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <Headers />

        {/* Title + meta */}
        <View style={styles.titleWrap}>
          <AppText
            color={colors.primary}
            align="center"
            marginBottom={12}
            size={30}
            font="lightFont"
          >
            مواقيت الصلاة
          </AppText>

          <View style={styles.metaRow}>
            <AppText align="right" color={colors.textSecondary} size={13}>
              {mode === "shia" ? "حسب المذهب الشيعي" : "حسب المذهب السني"}
            </AppText>
            {city && (
              <View style={styles.locationRow}>
                <MapPin size={14} color={colors.primary} />
                <AppText color={colors.textSecondary} size={13}>
                  {/* {city} */}
                  المنامة, البحرين
                </AppText>
              </View>
            )}
          </View>
        </View>

        {!!nextPrayer && (
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.card, borderColor: highlightBorder },
            ]}
          >
            <AppText size={12} color={colors.textSecondary}>
              الصلاة القادمة:
            </AppText>
            <AppText size={12} color={highlightTone} font="boldFont">
              {" "}
              {LABELS[nextPrayer]}{" "}
            </AppText>
            <AppText size={12} color={colors.textSecondary}>
              بعد
            </AppText>
            <AppText size={12} color={highlightTone} font="boldFont">
              {" "}
              {nextPrayerEta}
            </AppText>
          </View>
        )}

        {/* Day info row */}
        <View
          style={[
            styles.infoPanel,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.infoRow}>
            {dayName ? (
              <AppText size={13} color={colors.textSecondary}>
                اليوم:{" "}
                <AppText font="boldFont" color={colors.text}>
                  {dayName}
                </AppText>
              </AppText>
            ) : null}
            {hijri ? (
              <AppText size={13} color={colors.textSecondary}>
                {" "}
                | التاريخ الهجري:{" "}
                <AppText font="boldFont" color={colors.text}>
                  {hijri}
                </AppText>
              </AppText>
            ) : null}
          </View>

          {(ahkam || monasabat || layaliText) && (
            <View style={styles.tagsRow}>
              {ahkam ? (
                <View
                  style={[
                    styles.tag,
                    styles.tagWide, // ⬅️ new: make it stretch full width
                    {
                      borderColor: colors.border,
                      backgroundColor: dark ? "#1f1f1f" : "#faf7f2",
                    },
                  ]}
                >
                  <AppText
                    size={12}
                    color={colors.text}
                    font="boldFont"
                    numberOfLines={0}
                    align="left"
                  >
                    {ahkam}
                  </AppText>
                  <AppText
                    size={12}
                    color={colors.textSecondary}
                    style={styles.tagLabel}
                    align="right"
                  >
                    أحكام قص الشعر والأظافر:
                  </AppText>
                </View>
              ) : null}

              {monasabat ? (
                <View
                  style={[
                    styles.tag,
                    styles.tagCenter, // ⬅️ new
                    {
                      borderColor: "rgba(168,85,247,0.4)",
                      backgroundColor: "rgba(168,85,247,0.08)",
                    },
                  ]}
                >
                  <AppText
                    size={12}
                    color="#a855f7"
                    font="boldFont"
                    align="center" // ⬅️ center text
                    style={{ textAlign: "center" }} // ⬅️ enforce center on RN Text
                  >
                    المناسبة: {monasabat}
                  </AppText>
                </View>
              ) : null}

              {layaliText ? (
                <View
                  style={[
                    styles.tag,
                    {
                      borderColor: layali
                        ? "rgba(34,197,94,0.4)"
                        : "rgba(239,68,68,0.4)",
                      backgroundColor: layali
                        ? "rgba(34,197,94,0.08)"
                        : "rgba(239,68,68,0.08)",
                    },
                  ]}
                >
                  <AppText
                    size={12}
                    color={layali ? "#22c55e" : "#ef4444"}
                    font="boldFont"
                  >
                    {layaliText}
                  </AppText>
                </View>
              ) : null}
            </View>
          )}
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={{ marginTop: 24 }}
          />
        ) : error ? (
          <View style={{ padding: 20 }}>
            <AppText color="red" size={16} align="center">
              {error}
            </AppText>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            }
          >
            {/* LIST: each prayer is its own full-width line */}
            <View style={styles.list}>
              {ORDER.map((key) => {
                const value = times?.[key as keyof PrayerTimes] as
                  | string
                  | undefined;
                if (!isValidHHMM(value)) return null;

                const isNext = nextPrayer === key;

                return (
                  <Pressable
                    key={key}
                    android_ripple={{ color: "#00000010", radius: 280 }}
                    style={({ pressed }) => [
                      styles.lineCard,
                      { opacity: pressed ? 0.9 : 1 },
                      isNext && styles.nextPrayerCard,
                      {
                        borderColor: isNext ? highlightBorder : "transparent",
                        shadowColor: isNext ? highlightTone : colors.border,
                        backgroundColor: "transparent",
                      },
                    ]}
                  >
                    <LinearGradient
                      colors={
                        isNext
                          ? [colors.card, highlightBg]
                          : [colors.card, dark ? "#222" : "#faf7f2"]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.cardRow}
                    >
                      {/* icon + text together on the right */}
                      <View style={styles.iconTextRow}>
                        <View
                          style={[
                            styles.iconCircle,
                            {
                              backgroundColor: dark ? colors.border : "#eadfd6",
                            },
                            isNext && {
                              borderColor: highlightTone,
                              borderWidth: 1,
                            },
                          ]}
                        >
                          <MaterialIcons
                            name={ICONS[key] ?? "brightness-high"}
                            size={22}
                            color={isNext ? highlightTone : colors.primary}
                          />
                        </View>
                        <AppText align="right" color={colors.text}>
                          {LABELS[key]}
                        </AppText>
                      </View>

                      {/* prayer time aligned left */}
                      <AppText
                        align="right"
                        color={isNext ? highlightTone : colors.text}
                        font="boldFont"
                        size={18}
                      >
                        {value}
                      </AppText>
                    </LinearGradient>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
  },
  titleWrap: {
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 8,
    alignItems: "center",
  },
  badge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "center",
    gap: 2,
  },
  infoPanel: {
    width: "90%",
    marginTop: 14,
    marginBottom: 14,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    gap: 8,
    justifyContent: "center",
    alignSelf: "center",
  },
  infoRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 6,
    justifyContent: "center",
  },
  tagsRow: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
  },
  metaRow: {
    width: "100%",
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  locationRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 36,
  },
  // LIST container
  list: {
    width: "100%",
    gap: 12,
  },
  // Full-width line card
  lineCard: {
    width: "100%",
    borderRadius: 14,
    elevation: 2,
    overflow: "hidden",
  },
  // Row layout inside the card
  cardRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  iconTextRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8, // spacing between icon and label
  },
  textCol: {
    flex: 1,
    alignItems: "flex-end",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  nextPrayerCard: {
    borderWidth: 2,
    elevation: 3,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: "100%",
  },
  tagCenter: {
    justifyContent: "center", // ⬅️ center child horizontally
    alignSelf: "center", // ⬅️ center the chip within its row
  },

  // NEW: full-width variant for long text like Ahkam
  tagWide: {
    alignSelf: "stretch",
    borderRadius: 12, // a bit squarer looks better for blocks
    alignItems: "flex-start", // allow multi-line vertical alignment
  },

  // NEW: label & value behavior
  tagLabel: {
    flexShrink: 0,
    textAlign: "right",
  },
});

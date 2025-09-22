// screens/PrayerTimes.tsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { MapPin } from "lucide-react-native";
import * as Location from "expo-location";
import { useFocusEffect } from "@react-navigation/native";

import AppText from "../../components/AppText";
import { useAppTheme } from "../../hooks/useAppTheme";
import { getPrayerTimes, type PrayerTimes } from "../../utils/getPrayerTimes";
import { usePrayerMode } from "../../hooks/usePrayerMode";

// ---- Keys per mode ----
type ShiaKey = "Fajr" | "Shorooq" | "Dhuhr" | "Maghrib";
type SunniKey = "Fajr" | "Shorooq" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
type AnyKey = ShiaKey | SunniKey;

const ORDER_SHIA: ShiaKey[] = ["Fajr", "Shorooq", "Dhuhr", "Maghrib"];
const ORDER_SUNNI: SunniKey[] = ["Fajr", "Shorooq", "Dhuhr", "Asr", "Maghrib", "Isha"];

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
const ICONS: Partial<Record<AnyKey, "wb-sunny" | "brightness-high" | "brightness-low" | "nights-stay">> = {
  Fajr: "wb-sunny",
  Shorooq: "brightness-high",
  Dhuhr: "brightness-high",
  Asr: "brightness-low",
  Maghrib: "brightness-low",
  Isha: "nights-stay",
};

function toMin(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export default function PrayerTimes() {
  const { colors } = useAppTheme();
  const { mode, ready, refresh } = usePrayerMode("shia");

  const [times, setTimes] = useState<PrayerTimes | null>(null);
  const [nextPrayer, setNextPrayer] = useState<AnyKey | null>(null);
  const [city, setCity] = useState<string | null>(null);

  const ORDER = useMemo<AnyKey[]>(() => (mode === "shia" ? ORDER_SHIA : ORDER_SUNNI), [mode]);
  const LABELS = useMemo(
    () => (mode === "shia" ? (LABELS_SHIA as Record<AnyKey, string>) : (LABELS_SUNNI as Record<AnyKey, string>)),
    [mode]
  );
  const cardWidth = mode === "shia" ? "22%" : "30%";

  // Refresh from storage whenever this screen is focused (navigation back from Settings)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  useEffect(() => {
    if (!ready) return;

    (async () => {
      try {
        const data = await getPrayerTimes({ mode });
        setTimes(data);

        // Optional: show city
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
          // ignore location errors to keep UI smooth
        }

        // Next prayer (mode-aware)
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const prayerTimesInMinutes = ORDER.map((key) => ({
          key,
          minutes: toMin((data as Record<string, string>)[key]),
        })).sort((a, b) => a.minutes - b.minutes);

        let upcoming: AnyKey | null =
          prayerTimesInMinutes.find((p) => p.minutes > currentMinutes)?.key ?? null;

        if (!upcoming) upcoming = ORDER[0];
        setNextPrayer(upcoming);
      } catch (error) {
        console.error("Error loading prayer times or location:", error);
      }
    })();
  }, [mode, ready, ORDER]);

  if (!times) {
    return (
      <AppText align="center" color={colors.text}>
        جارٍ التحميل...
      </AppText>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.locationContainer}>
          <MapPin size={16} color={colors.primary} />
          {/* <AppText color={colors.text}>{city || "المنامة، البحرين"}</AppText> */}
          <AppText color={colors.text}>{"المنامة، البحرين"}</AppText>
        </View>

        <AppText width="100%" align="right" color={colors.textSecondary} size={14}>
          {mode === "shia" ? "حسب المذهب الشيعي" : "حسب المذهب السني"}
        </AppText>
      </View>

      {/* Prayer Cards */}
      <View style={styles.prayerGrid}>
        {ORDER.map((key) => (
          <View
            key={key}
            style={[
              styles.prayerCard,
              { width: cardWidth, backgroundColor: colors.background },
              key === nextPrayer && styles.nextPrayerCard,
            ]}
          >
            <MaterialIcons
              name={ICONS[key] ?? "brightness-high"}
              size={24}
              color={key === nextPrayer ? colors.primary : colors.text}
            />
            <AppText size={14} font="lightFont" align="center" color={colors.text}>
              {LABELS[key]}
            </AppText>
            <AppText align="center" color={colors.text}>
              {(times as Record<string, string>)[key]}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    marginHorizontal: 16,
    padding: 16,
    marginBottom: 40,
    borderRadius: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
  },
  header: {
    marginBottom: 16,
    alignItems: "flex-end",
  },
  locationContainer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  prayerGrid: {
    flexDirection: "row-reverse",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  prayerCard: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  nextPrayerCard: {
    borderColor: "#FFA500",
    borderWidth: 2,
    shadowColor: "#FFA500",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
});

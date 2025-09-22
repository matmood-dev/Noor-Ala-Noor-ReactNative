// hooks/usePrayerMode.ts
import { useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type PrayerMode = "shia" | "sunni";
const KEY = "prayerMode";

/** ---------- Tiny event bus so all screens update instantly ---------- */
type Listener = (m: PrayerMode) => void;
const listeners = new Set<Listener>();
function subscribe(fn: Listener) {
  listeners.add(fn);
  // ✅ ensure cleanup returns void, not boolean
  return () => {
    listeners.delete(fn);
  };
}
function notifyAll(m: PrayerMode) {
  for (const fn of listeners) fn(m);
}
/** ------------------------------------------------------------------- */

export function usePrayerMode(defaultMode: PrayerMode = "shia") {
  const [mode, setMode] = useState<PrayerMode>(defaultMode);
  const [ready, setReady] = useState(false);

  const load = useCallback(async () => {
    const v = await AsyncStorage.getItem(KEY);
    if (v === "shia" || v === "sunni") {
      setMode(v);
    } else {
      await AsyncStorage.setItem(KEY, defaultMode);
      setMode(defaultMode);
    }
  }, [defaultMode]);

  useEffect(() => {
    load().finally(() => setReady(true));
    const unsub = subscribe(setMode);
    return unsub; // ✅ returns () => void
  }, [load]);

  const save = (m: PrayerMode) => {
    setMode(m);
    AsyncStorage.setItem(KEY, m).catch(() => {});
    notifyAll(m); // broadcast to all subscribers
  };

  return { mode, setMode: save, ready, refresh: load };
}

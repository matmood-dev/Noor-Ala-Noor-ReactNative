import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, StyleSheet, Platform } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Swipeable } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@react-navigation/native";

import { useAudio } from "../../../context/AudioContext";
import AppText from "../../../components/AppText";
import { rootNavigate } from "../../../navigation/rootNavigation";

export default function MiniPlayer() {
  const {
    isPlaying,
    toggle,
    stop,
    currentTitle,
    reciterName,
    currentId,
    currentDuaId,
    currentDuaFrom,
  } = useAudio();

  const [dismissed, setDismissed] = useState(false);
  const insets = useSafeAreaInsets();
  const { colors, dark } = useTheme();

  const onPrimary = dark ? "#1b1b1b" : "#ffffff";
  const onPrimarySub = dark ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.8)";

  const trackKey = currentId ?? null;

  useEffect(() => {
    if (trackKey) setDismissed(false);
  }, [trackKey]);

  if (!trackKey || dismissed) return null;

  const navigateToPlayer = () => {
    const id = currentId ?? "";
    const [kind, rec, tail] = id.split("|"); // q|reciter|surah OR d|reciter|<url-encoded>

    if (kind === "q") {
      rootNavigate("Main", {
        screen: "FullAudioPlayerScreen",
        params: {
          reciterId: rec,
          reciterName,
          surahName: currentTitle,
          surahKey: tail, // eg. "2"
          autoplay: true,
        },
      });
    } else if (kind === "d") {
      rootNavigate("Main", {
        screen: "DuaPlayerScreen",
        params: {
          duaId: currentDuaId ?? "unknown",
          title: currentTitle,
          url: decodeURIComponent(tail ?? ""),
          from: currentDuaFrom ?? "list",
        },
      });
    }
  };

  return (
    <View
      style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 0) }]}
      pointerEvents="box-none"
    >
      <Swipeable
        renderLeftActions={() => <View style={{ width: 80 }} />}
        renderRightActions={() => <View style={{ width: 80 }} />}
        onSwipeableOpen={async () => {
          setDismissed(true);
          try {
            await stop(); // ⬅️ will clear currentId and fully release
          } catch {}
        }}
      >
        <View
          style={[
            styles.bar,
            {
              backgroundColor: colors.primary,
              borderTopColor: colors.border,
            },
          ]}
        >
          {/* Left side: tap to open full player */}
          <TouchableOpacity
            style={styles.textBox}
            onPress={navigateToPlayer}
            activeOpacity={0.85}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 12 }}
          >
            <AppText
              color={onPrimary}
              font="duaBoldFont"
              size={20}
              numberOfLines={1}
            >
              {currentTitle}
            </AppText>
            <AppText
              color={onPrimarySub}
              font="lightFont"
              size={14}
              numberOfLines={1}
            >
              {reciterName}
            </AppText>
          </TouchableOpacity>

          {/* Right side: dedicated play/pause */}
          <TouchableOpacity
            onPress={toggle}
            activeOpacity={0.9}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.playBtn}
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? "إيقاف مؤقت" : "تشغيل"}
          >
            <Ionicons name={isPlaying ? "pause" : "play"} size={28} color={onPrimary} />
          </TouchableOpacity>
        </View>
      </Swipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 10,
  },
  bar: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    ...Platform.select({ ios: { paddingTop: 14 } }),
  },
  textBox: { flexDirection: "column", flexShrink: 1, paddingRight: 12 },
  playBtn: { paddingHorizontal: 6, paddingVertical: 4 },
});

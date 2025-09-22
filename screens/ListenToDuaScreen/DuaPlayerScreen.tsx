import React, { useMemo, useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Platform,
  TouchableOpacity,
  StatusBar,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import {
  useNavigation,
  useRoute,
  useTheme,
  RouteProp,
} from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import Slider from "@react-native-community/slider";
import { Ionicons } from "@expo/vector-icons";
import AppText from "../../components/AppText";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types/navigation";
import { DUAS_AUDIO, RECITER_AVATARS } from "../../data/duaAudio";
import { useAudio } from "../../context/AudioContext";

type Nav = NativeStackNavigationProp<RootStackParamList, "DuaPlayerScreen">;
type R = RouteProp<RootStackParamList, "DuaPlayerScreen">;

const fmt = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};

const getAvatarSource = (reciter?: { avatar?: string; avatarUrl?: string }) => {
  if (!reciter) return null;
  if (reciter.avatar && RECITER_AVATARS[reciter.avatar])
    return RECITER_AVATARS[reciter.avatar];
  if (reciter.avatarUrl) return { uri: reciter.avatarUrl };
  return null;
};

export default function DuaPlayerScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<R>();
  const { colors, dark } = useTheme();
  const { title, url, duaId } = route.params;
  const { height } = useWindowDimensions();

  const { isPlaying, isLoading, duration, position, play, toggle, seekTo } =
    useAudio();

  const [showReciters, setShowReciters] = useState(false);

  const reciterList = useMemo(() => {
    const dua = DUAS_AUDIO.find((d) => d.id === duaId);
    if (!dua) return [{ id: "default", name: "افتراضي", url }];
    return dua.reciters ?? [{ id: "default", name: "افتراضي", url }];
  }, [duaId, url]);

  const [reciterIndex, setReciterIndex] = useState(0);

  // Reset index when dua changes or the list itself changes
  useEffect(() => {
    const idx = reciterList.findIndex((r) => r.url === url);
    setReciterIndex(idx >= 0 ? idx : 0);
  }, [duaId, url, reciterList]);

  const currentReciter = reciterList[reciterIndex] ?? reciterList[0];
  const currentUrl = currentReciter?.url ?? url ?? "";

  // 🎵 load Dua on mount & reciter change
  useEffect(() => {
    if (!currentUrl) return; // no source to play yet
    play({
      type: "dua",
      duaId,
      url: currentUrl,
      reciterId: currentReciter.id,
      reciterName: currentReciter.name,
      displayName: title,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duaId, currentUrl, currentReciter.id, currentReciter.name, title]);

  const safeDur = Math.max(0, duration || 0);
  const safePos = Math.min(Math.max(0, position || 0), safeDur);

  return (
    <LinearGradient
      colors={dark ? [colors.background, colors.card] : ["#fdfcfb", "#f3e7d9"]}
      style={{ flex: 1 }}
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <View style={[styles.container, { backgroundColor: "transparent" }]}>
        {/* Back */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.navigate("DuaListScreen")}
        >
          <Ionicons name="chevron-back" size={26} color={colors.primary} />
        </TouchableOpacity>

        {/* Title */}
        <AppText
          color={colors.primary}
          font="duaBoldFont"
          size={42}
          align="center"
          marginBottom={8}
          paddingHorizontal={40}
        >
          {title}
        </AppText>

        <View style={{ alignItems: "center", marginBottom: 12 }}>
          <AppText align="center" color={colors.text} font="normalFont">
            بصوت: {currentReciter?.name ?? "غير معروف"}
          </AppText>
          <TouchableOpacity
            onPress={() => setShowReciters(true)}
            style={{
              marginTop: 8,
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: colors.card,
            }}
          >
            <AppText color={colors.primary} font="boldFont">
              تغيير القارئ
            </AppText>
          </TouchableOpacity>
        </View>

        <View style={styles.imageBox}>
          <Image
            source={
              getAvatarSource(currentReciter) ??
              require("../../assets/reciters/placeholder.jpg")
            }
            style={styles.reciterImage}
            resizeMode="cover"
          />
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          )}
        </View>

        {/* Slider */}
        <View style={{ width: "100%", marginTop: 26 }}>
          <Slider
            style={{ width: "100%", height: 40 }}
            minimumValue={0}
            maximumValue={safeDur || 1}
            value={safePos}
            onSlidingComplete={seekTo}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={dark ? "#444" : "#ddd"}
            thumbTintColor={colors.primary}
            disabled={isLoading || !safeDur}
          />
        </View>

        {/* Time */}
        <View style={styles.timeRow}>
          <AppText color={colors.text} font="boldFont">
            {safeDur ? fmt(safePos) : "--:--"}
          </AppText>
          <AppText color={colors.text} font="boldFont">
            {safeDur ? fmt(safeDur - safePos) : "--:--"}
          </AppText>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            onPress={() => seekTo(Math.max(0, safePos - 15000))}
            disabled={isLoading}
          >
            <Ionicons
              name="play-back"
              size={36}
              color={isLoading ? colors.border : colors.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={toggle}
            style={[
              styles.playButton,
              { backgroundColor: colors.primary },
              isLoading && { opacity: 0.6 },
            ]}
            disabled={isLoading}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={42}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => seekTo(safePos + 15000)}
            disabled={isLoading}
          >
            <Ionicons
              name="play-forward"
              size={36}
              color={isLoading ? colors.border : colors.primary}
            />
          </TouchableOpacity>
        </View>

        {/* Reciter chooser */}
        <Modal
          transparent
          visible={showReciters}
          onRequestClose={() => setShowReciters(false)}
          animationType="fade"
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.modalCard,
                {
                  backgroundColor: colors.card,
                  maxHeight: Math.round(height * 0.6), // 👈 cap modal height ~60% of screen
                },
              ]}
            >
              <AppText
                font="duaBoldFont"
                size={20}
                align="center"
                color={colors.primary}
                style={{ marginBottom: 10 }}
              >
                اختر القارئ
              </AppText>

              <FlatList
                data={reciterList}
                keyExtractor={(r) => r.id}
                style={{ maxHeight: Math.round(height * 0.38) }} // 👈 list area height
                contentContainerStyle={{ paddingBottom: 8 }}
                renderItem={({ item, index }) => {
                  const active = index === reciterIndex;
                  const src = getAvatarSource(item);
                  return (
                    <TouchableOpacity
                      onPress={() => {
                        setReciterIndex(index);
                        setShowReciters(false);
                      }}
                      style={[
                        styles.reciterRow,
                        {
                          borderColor: active ? colors.primary : colors.border,
                          backgroundColor: active
                            ? colors.primary
                            : "transparent",
                        },
                      ]}
                    >
                      {src ? (
                        <Image
                          source={src}
                          style={styles.avatar}
                          resizeMode="cover"
                        />
                      ) : (
                        <View
                          style={[
                            styles.avatar,
                            { backgroundColor: colors.border },
                          ]}
                        />
                      )}
                      <AppText color={active ? "#fff" : colors.text}>
                        {item.name}
                      </AppText>
                    </TouchableOpacity>
                  );
                }}
              />

              <TouchableOpacity
                onPress={() => setShowReciters(false)}
                style={[styles.closeBtn, { borderColor: colors.border }]}
              >
                <AppText color={colors.text}>إغلاق</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 60 : 90,
  },
  backBtn: {
    position: "absolute",
    top: Platform.OS === "android" ? 70 : 100,
    left: 20,
    zIndex: 10,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
    marginBottom: 30,
  },
  controls: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  playButton: { borderRadius: 50, padding: 20, elevation: 6 },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: { width: "100%", maxWidth: 420, borderRadius: 16, padding: 16 },
  closeBtn: {
    marginTop: 8,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  avatar: { width: 50, height: 50, borderRadius: 18, marginRight: 10 },
  reciterRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
  },
  imageBox: {
    width: "100%",
    marginBottom: 30,
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  reciterImage: { width: "100%", height: 230, borderRadius: 20 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  skipBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  skipLabel: {
    fontSize: 12,
    marginTop: 2,
    color: "#666", // or use colors.text
  },
});

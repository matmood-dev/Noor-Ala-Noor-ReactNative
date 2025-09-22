import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
} from "react-native";
import Slider from "@react-native-community/slider";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  useNavigation,
  useRoute,
  RouteProp,
  useTheme,
  useIsFocused, // ⬅️ NEW
} from "@react-navigation/native";
import { useAudio } from "../../context/AudioContext";
import AppText from "../../components/AppText";
import OverlayLoader from "../../components/OverlayLoader";

import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../types/navigation";

type Nav = NativeStackNavigationProp<
  RootStackParamList,
  "FullAudioPlayerScreen"
>;
type Route = RouteProp<RootStackParamList, "FullAudioPlayerScreen">;

export default function FullAudioPlayerScreen() {
  const reciterImages: Record<string, any> = {
    "ar.minshawi": require("../../assets/reciters/minshawi.jpg"),
    "ar.kazemi": require("../../assets/reciters/kademi.jpg"),
    "ar.mrashad": require("../../assets/reciters/mrashad.jpg"),
    "ar.kjalil": require("../../assets/reciters/kjalil.jpg"),
    "ar.maher": require("../../assets/reciters/maher.jpg"),
    "ar.sghamdi": require("../../assets/reciters/sghamdi.jpg"),
    "ar.ajmy": require("../../assets/reciters/ajmy.jpg"),
    "ar.lahidan": require("../../assets/reciters/lahidan.jpg"),
    "ar.mrayan": require("../../assets/reciters/mrayan.jpg"),
  };

  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors, dark } = useTheme();
  const isFocused = useIsFocused(); // ⬅️ NEW

  const {
    surahName,
    reciterName,
    reciterId,
    surahNumber,
    surahKey,
    autoplay = true,
  } = route.params;

  const { isPlaying, play, position, duration, seekTo, toggle, currentId } =
    useAudio();

  // derive playback key (number or string)
  const playbackKey = useMemo(() => {
    if (surahKey && surahKey.trim().length > 0) {
      return /^\d+$/.test(surahKey) ? Number(surahKey) : surahKey;
    }
    if (typeof surahNumber === "number") return surahNumber;
    return null;
  }, [surahKey, surahNumber]);

  // target id for this screen
  const desiredId = useMemo(
    () =>
      playbackKey != null ? `q|${reciterId}|${String(playbackKey)}` : null,
    [reciterId, playbackKey]
  );

  // ensure autoplay only once per (reciterId+surah)
  const autoKeyRef = React.useRef<string | null>(null);
  const didAutoRef = React.useRef(false);

  useEffect(() => {
    if (desiredId && desiredId !== autoKeyRef.current) {
      autoKeyRef.current = desiredId;
      didAutoRef.current = false; // reset when target changes
    }
  }, [desiredId]);

  const [initializing, setInitializing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [previewMs, setPreviewMs] = useState(0);
  const [sliderWidth, setSliderWidth] = useState(0);

  // Autoplay ONLY when focused, and only once per target
  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!isFocused) return;           // ⬅️ guard by focus
      if (!autoplay) return;
      if (!reciterId || playbackKey == null) return;
      if (!desiredId) return;
      if (didAutoRef.current) return;   // ⬅️ only once per track while mounted
      if (currentId === desiredId) return;

      setInitializing(true);
      try {
        await play(
          {
            type: "quran",
            surah: playbackKey,
            reciterId,
            reciterName,
            displayName: surahName,
          },
          { force: true }
        );
        if (mounted) didAutoRef.current = true;
      } finally {
        if (mounted) setInitializing(false);
      }
    };
    run();
    return () => {
      mounted = false;
    };
  }, [
    isFocused, // ⬅️ key difference
    autoplay,
    reciterId,
    reciterName,
    surahName,
    playbackKey,
    desiredId,
    currentId,
    play,
  ]);

  const onPlayPress = async () => {
    if (busy || initializing) return;
    setBusy(true);
    try {
      const safeDuration = Math.max(0, duration || 0);
      const safePosition = Math.min(Math.max(0, position || 0), safeDuration);

      const nearEnd = safeDuration > 0 && safePosition >= safeDuration - 750;
      if (nearEnd) {
        await seekTo(0);
        if (!isPlaying) {
          await toggle();
        }
        return;
      }
      await toggle();
    } finally {
      setBusy(false);
    }
  };

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  const imgSource =
    reciterImages[reciterId] ??
    require("../../assets/reciters/placeholder.jpg");

  const sliderDisabled = initializing || !duration || duration <= 1;

  const safeDuration = Math.max(0, duration || 0);
  const safePosition = Math.min(Math.max(0, position || 0), safeDuration);
  const remainingMs = Math.max(safeDuration - safePosition, 0);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() =>
          navigation.navigate("SurahAudioScreen", {
            reciterId,
            reciterName,
          })
        }
      >
        <Ionicons name="chevron-back" size={26} color={colors.primary} />
      </TouchableOpacity>

      {/* Surah Name */}
      <AppText
        color={colors.primary}
        font="duaBoldFont"
        size={50}
        marginBottom={8}
        align="center"
      >
        {surahName}
      </AppText>
      <AppText font="lightFont" align="center" marginBottom={50} color={colors.text}>
        بصوت: {reciterName}
      </AppText>

      {/* Reciter Image */}
      <View style={styles.imageBox}>
        <Image source={imgSource} style={styles.reciterImage} resizeMode="cover" />
      </View>

      {/* Loader */}
      {initializing && (
        <OverlayLoader visible={initializing} message="جاري التحميل..." />
      )}

      {/* Slider */}
      <View
        onLayout={(e) => {
          setSliderWidth(e.nativeEvent.layout.width);
        }}
        style={{ width: "100%", justifyContent: "center" }}
      >
        {isScrubbing && (
          <View
            style={[
              styles.scrubBubble,
              {
                left: Math.min(
                  Math.max((previewMs / (duration || 1)) * sliderWidth - 28, 0),
                  Math.max(sliderWidth - 56, 0)
                ),
              },
            ]}
          >
            <AppText font="boldFont" size={12} align="center" color="#fff">
              {formatTime(previewMs)}
            </AppText>
          </View>
        )}
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          onSlidingStart={() => {
            setIsScrubbing(true);
            setPreviewMs(position);
          }}
          onValueChange={(val) => setPreviewMs(val)}
          onSlidingComplete={async (val) => {
            setIsScrubbing(false);
            await seekTo(val);
          }}
          disabled={sliderDisabled}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={dark ? "#444" : "#ddd"}
          thumbTintColor={colors.primary}
        />
      </View>

      {/* Time Row */}
      <View style={styles.timeRow}>
        <AppText color={colors.text} font="boldFont" align="left">
          {safeDuration ? formatTime(safePosition) : "--:--"}
        </AppText>
        <AppText color={colors.text} font="boldFont" align="right">
          {safeDuration ? formatTime(remainingMs) : "--:--"}
        </AppText>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity disabled>
          <Ionicons name="play-back" size={36} color={colors.border} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onPlayPress}
          style={[
            styles.playButton,
            { backgroundColor: colors.primary },
            (busy || initializing) && { opacity: 0.6 },
          ]}
          disabled={busy || initializing}
        >
          <Ionicons name={isPlaying ? "pause" : "play"} size={42} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity disabled>
          <Ionicons name="play-forward" size={36} color={colors.border} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "android" ? 50 : 80,
  },
  backBtn: {
    position: "absolute",
    top: Platform.OS === "android" ? 80 : 100,
    left: 20,
    zIndex: 10,
  },
  imageBox: {
    width: "100%",
    marginBottom: 30,
    borderRadius: 20,
    overflow: "hidden",
  },
  slider: {
    width: "100%",
    height: 40,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  playButton: {
    borderRadius: 50,
    padding: 20,
    elevation: 6,
  },
  reciterImage: {
    width: "100%",
    height: 230,
    borderRadius: 20,
  },
  scrubBubble: {
    position: "absolute",
    bottom: 44,
    width: 56,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
});

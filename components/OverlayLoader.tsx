import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Platform, Pressable, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import AppText from "./AppText";

type Props = {
  visible: boolean;
  message?: string;
  onBackdropPress?: () => void;
};

const PALETTE = {
  bg1: "rgba(253,252,251,0.9)", // #fdfcfb with alpha
  bg2: "rgba(243,231,217,0.95)", // #f3e7d9 with alpha
  brown: "#6b4c3b",
  text: "#5a4a3c",
};

export default function OverlayLoader({
  visible,
  message = "جاري التحميل...",
  onBackdropPress,
}: Props) {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.98)).current;
  const pulse = useRef(new Animated.Value(0)).current; // 0→1 loop for ring
  const rotate = useRef(new Animated.Value(0)).current; // 0→1 loop for icon

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
      // Pulse ring
      Animated.loop(
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        })
      ).start();
      // Gentle rotation
      Animated.loop(
        Animated.timing(rotate, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        })
      ).start();
    } else {
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 0.98,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fade, scale, pulse, rotate]);

  if (!visible) return null;

  const ringScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.25],
  });
  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0],
  });
  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onBackdropPress} />

      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <LinearGradient
          colors={[PALETTE.bg1, PALETTE.bg2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        />

        {/* Pulsing ring */}
        <Animated.View
          style={[
            styles.ring,
            {
              transform: [{ scale: ringScale }],
              opacity: ringOpacity,
              borderColor: "rgba(107,76,59,0.35)", // brown with alpha
            },
          ]}
        />

        {/* Center icon (rotating) */}
        <Animated.View style={{ transform: [{ rotate: spin }] }}>
          <Ionicons name="musical-notes" size={36} color={PALETTE.brown} />
        </Animated.View>

        <AppText
          style={{ marginTop: 12 }}
          color={PALETTE.text}
          font="lightFont"
        >
          {message}
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  card: {
    width: 220,
    height: 180,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
      },
      android: { elevation: 6 },
    }),
    backgroundColor: "transparent",
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  ring: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
  },
});

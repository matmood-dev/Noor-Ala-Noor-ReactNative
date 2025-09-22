import React from "react";
import {
  View,
  TextInput,
  Image,
  StyleSheet,
  Platform,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types/navigation";
import { useAppTheme } from "../../hooks/useAppTheme";
import AppText from "../AppText";

export default function HomeHero() {
const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
const { colors, dark } = useAppTheme();

  return (
    <View style={styles.container}>
      {/* Search Box */}
      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            // Android-friendly shadow
            ...Platform.select({
              android: { elevation: 2 },
              ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 6,
              },
            }),
          },
        ]}
      >
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          placeholder="ابحث عن سورة أو قارئ..."
          placeholderTextColor={colors.textSecondary}
          style={[styles.input, { color: colors.text }]}
          textAlign="right"
        />
        <Ionicons name="mic-outline" size={20} color={colors.text} />
      </View>

      {/* Hero Card (two-layer for Android shadows + rounded corners) */}
      <View
        style={[
          styles.heroShadow, // outer shadow holder
          Platform.OS === "android" ? { elevation: 8, backgroundColor: colors.card } : {},
        ]}
      >
        <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
            {/* Theme-aware gradient overlay (warm, no blue) */}
            <LinearGradient
              colors={
                dark
                  ? ["rgba(24,20,20,0.00)", "rgba(24,20,20,0.55)"] // espresso tint
                  : ["rgba(0,0,0,0.00)", "rgba(0,0,0,0.20)"]       // soft vignetting
              }
              style={StyleSheet.absoluteFill}
            />
            {/* Keep blur only on iOS for performance/quality */}
            {Platform.OS === "ios" && (
              <BlurView
                intensity={14}
                tint={dark ? "dark" : "light"}
                style={StyleSheet.absoluteFill}
              />
            )}

            <View style={styles.heroContent}>
              <View style={styles.textContainer}>
                <AppText align="center" size={22} color={dark ? "#f5f3ef" : "#000000ff"}>
                  استمع للقرآن الكريم
                </AppText>
                <AppText
                  size={15}
                  color={dark ? "rgba(245,243,239,0.85)" : "rgba(0, 0, 0, 0.9)"}
                  style={{ marginTop: 6 }}
                  align="center"
                >
                  تطبيقك المفضل لتلاوة القرآن وتدبر معانيه
                </AppText>

                <Pressable
                  onPress={() => navigation.navigate("ReciterListScreen")}
                  android_ripple={{ color: "#ffffff22", borderless: false }}
                  style={[
                    styles.heroButton,
                    { backgroundColor: colors.primary },
                    Platform.OS === "android" ? { elevation: 2 } : {},
                  ]}
                >
                  <AppText color="#fff">ابدأ الاستماع</AppText>
                  <Ionicons name="play" size={16} color="#fff" style={styles.buttonIcon} />
                </Pressable>
              </View>

              <Image
                source={require("../../assets/quran-illustration.png")}
                style={styles.heroForegroundImage}
              />
            </View>
        </View>
      </View>
    </View>
  );
}

const CARD_RADIUS = 24;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
  },

  /* Search */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 20,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 8,
  },

  /* Hero two-layer */
  heroShadow: {
    borderRadius: CARD_RADIUS,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.10,
        shadowRadius: 20,
      },
      android: {
        // elevation set inline where used (requires bg color)
      },
    }),
  },
  heroCard: {
    borderRadius: CARD_RADIUS,
    overflow: "hidden", // clip children nicely
    height: 200,
  },
  heroBg: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  heroBgImage: {
    opacity: 0.85, // soften the art a bit
  },

  heroContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
    alignItems: "flex-end",
    zIndex: 1,
  },
  heroButton: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    alignSelf: "center",
  },
  buttonIcon: {
    marginRight: 8,
  },
  heroForegroundImage: {
    width: 110,
    height: 110,
    margin: 5,
    resizeMode: "contain",
    opacity: 0.95,
  },
});

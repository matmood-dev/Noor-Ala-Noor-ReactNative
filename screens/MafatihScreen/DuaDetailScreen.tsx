import React, { useState, useEffect, useRef } from "react";
import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from "react-native";
import {
  RouteProp,
  useRoute,
  useNavigation,
  useTheme,
} from "@react-navigation/native";
import { RootStackParamList } from "../../types/navigation";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import AppText from "../../components/AppText";

const FONT_KEY = "dua_detail_font_size";
const DEFAULT_SIZE = 34;

const AnimatedAppText = Animated.createAnimatedComponent(AppText);

type DuaDetailRouteProp = RouteProp<RootStackParamList, "DuaDetailScreen">;

export default function DuaDetailScreen() {
  const route = useRoute<DuaDetailRouteProp>();
  const navigation = useNavigation();
  const { title, header, text, text2 } = route.params;
  const { colors, dark } = useTheme();

  const [fontSize, setFontSize] = useState<number>(DEFAULT_SIZE);
  const fontAnim = useRef(new Animated.Value(DEFAULT_SIZE)).current;
  const lineHeightAnim = useRef(new Animated.Value(DEFAULT_SIZE * 1.5)).current;

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(FONT_KEY);
      if (saved) {
        const num = Number(saved);
        setFontSize(num);
        fontAnim.setValue(num);
        lineHeightAnim.setValue(num * 1.5);
      }
    })();
  }, [fontAnim, lineHeightAnim]);

  const onFontChange = (v: number) => {
    setFontSize(v);
    Animated.parallel([
      Animated.timing(fontAnim, {
        toValue: v,
        duration: 160,
        useNativeDriver: false,
      }),
      Animated.timing(lineHeightAnim, {
        toValue: v * 1.5,
        duration: 160,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const onSlidingComplete = async (v: number) => {
    await AsyncStorage.setItem(FONT_KEY, String(v));
  };

  return (
    <LinearGradient
      colors={
        dark
          ? [colors.background, colors.card]
          : ["#fdfcfb", "#f7f0e8", "#f3e7d9"]
      }
      style={{ flex: 1 }}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View style={styles.headerSection}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <LinearGradient
              colors={[colors.primary, colors.notification]}
              style={styles.backButtonGradient}
            >
              <MaterialIcons name="arrow-back" size={24} color="#ffffff" />
            </LinearGradient>
          </TouchableOpacity>

          <LinearGradient
            colors={[colors.primary, colors.notification]}
            style={styles.titleContainer}
          >
            <AppText color="white" font="lightFont" size={26} align="center">
              {title}
            </AppText>
            <View style={styles.titleUnderline} />
          </LinearGradient>
        </View>

        {/* Control Bar */}
        <View style={[styles.controlBar, { backgroundColor: colors.card }]}>
          <LinearGradient
            colors={dark ? [colors.card, colors.border] : ["#ffffff", "#fafafa"]}
            style={styles.controlBarGradient}
          >
            <AppText color={colors.primary} style={{ marginBottom: 6 }}>
              حجم الخط
            </AppText>

            <Slider
              style={{ flex: 1, marginHorizontal: 12 }}
              minimumValue={20}
              maximumValue={60}
              step={1}
              value={fontSize}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
              onValueChange={onFontChange}
              onSlidingComplete={onSlidingComplete}
            />

            <AppText color={colors.primary} font="boldFont" size={16}>
              {fontSize}
            </AppText>
          </LinearGradient>
        </View>

        {/* Dua Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.duaContentContainer,
              { backgroundColor: colors.card },
            ]}
          >
            <LinearGradient
              colors={dark ? [colors.card, colors.border] : ["#ffffff", "#fafafa"]}
              style={styles.duaContentGradient}
            >
              <View
                style={[
                  styles.decorativeTop,
                  { backgroundColor: colors.border },
                ]}
              />

              <View style={styles.duaTextContainer}>
                {header ? (
                  <AppText
                    align="center"
                    size={30}
                    color={colors.primary}
                    font="duaLightFont"
                  >
                    {header}
                  </AppText>
                ) : null}

                <AppText
                  font="QuranFont"
                  align="center"
                  size={60}
                  color={colors.primary}
                >
                  ﷽
                </AppText>

                {/* Animated font size + line height */}
                <AnimatedAppText
                  style={{
                    fontSize: fontAnim,
                    lineHeight: Animated.multiply(fontAnim, 1.5),
                  }}
                  font="duaNormalFont"
                  align="center"
                  color={colors.text}
                >
                  {text || "لم يتم العثور على نص الدعاء."}
                </AnimatedAppText>

                {text2 ? (
                  <AnimatedAppText
                    style={{
                      fontSize: fontAnim,
                      lineHeight: Animated.multiply(fontAnim, 1.5),
                    }}
                    font="duaNormalFont"
                    align="center"
                    color={colors.text}
                  >
                    {text2}
                  </AnimatedAppText>
                ) : null}
              </View>

              <View
                style={[
                  styles.decorativeBottom,
                  { backgroundColor: colors.border },
                ]}
              />
            </LinearGradient>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  headerSection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  backButton: {
    position: "absolute",
    top: 10,
    left: 16,
    zIndex: 1,
    borderRadius: 25,
    overflow: "hidden",
  },
  backButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  titleContainer: {
    paddingVertical: 20,
    paddingHorizontal: 50,
    borderRadius: 20,
    alignItems: "center",
  },
  titleUnderline: {
    width: 60,
    height: 3,
    backgroundColor: "#ffffff",
    borderRadius: 2,
    marginTop: 8,
    opacity: 0.8,
  },
  controlBar: {
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    overflow: "hidden",
  },
  controlBarGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  duaContentContainer: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: "hidden",
  },
  duaContentGradient: {
    position: "relative",
  },
  decorativeTop: {
    height: 4,
  },
  duaTextContainer: {
    padding: 24,
  },
  decorativeBottom: {
    height: 4,
  },
});

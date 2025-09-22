import React, { useEffect, useRef, useState } from "react";
import {
  ScrollView,
  Text,
  StyleSheet,
  View,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
  Animated,
} from "react-native";
import axios from "axios";
import { useRoute, useNavigation, useTheme } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types/navigation";

import DropdownHeader from "../components/DropdownHeader";
import AppText from "../components/AppText";

import Slider from "@react-native-community/slider";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PAGE_FONT_KEY = "page_view_font_size";
const DEFAULT_SIZE = 18;

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "PageView">;

const AnimatedText = Animated.createAnimatedComponent(Text);

export default function PageView() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<any>();
  const { colors, dark } = useTheme();
  const { pageNumber } = route.params as { pageNumber: number };

  const [pageData, setPageData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Font size state + animated values
  const [fontSize, setFontSize] = useState<number>(DEFAULT_SIZE);
  const fontAnim = useRef(new Animated.Value(DEFAULT_SIZE)).current;
  const lineHeightAnim = useRef(new Animated.Value(DEFAULT_SIZE * 1.6)).current;
  const ayahNumberSize = Animated.multiply(fontAnim, 0.75);

  useEffect(() => {
    setLoading(true);
    axios
      .get(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani`)
      .then((res) => {
        setPageData(res.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [pageNumber]);

  // Load saved font size once
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(PAGE_FONT_KEY);
      if (saved) {
        const num = Number(saved);
        setFontSize(num);
        fontAnim.setValue(num);
        lineHeightAnim.setValue(num * 1.6);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onFontChange = (v: number) => {
    setFontSize(v);
    Animated.parallel([
      Animated.timing(fontAnim, {
        toValue: v,
        duration: 150,
        useNativeDriver: false,
      }),
      Animated.timing(lineHeightAnim, {
        toValue: v * 1.6,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  const onSlidingComplete = async (v: number) => {
    await AsyncStorage.setItem(PAGE_FONT_KEY, String(v));
  };

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.centered, { backgroundColor: colors.background }]}
      >
        <StatusBar
          barStyle={dark ? "light-content" : "dark-content"}
          backgroundColor={colors.background}
        />
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const surahGroups: { [surahNumber: number]: any[] } = {};
  pageData.ayahs.forEach((ayah: any) => {
    if (!surahGroups[ayah.surah.number]) {
      surahGroups[ayah.surah.number] = [];
    }
    surahGroups[ayah.surah.number].push(ayah);
  });

  return (
    <LinearGradient
      colors={(colors as any).gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar
          barStyle={dark ? "light-content" : "dark-content"}
          backgroundColor={colors.background}
        />

        <View
          style={{
            zIndex: 1000,
            paddingHorizontal: 16,
            marginBottom: 8,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Back button */}
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name={"chevron-back"} size={28} color={colors.text} />
          </TouchableOpacity>

          {/* Page dropdown in the center */}
          <DropdownHeader currentPage={pageNumber} />

          {/* Spacer to balance layout */}
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.mainContent}>
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            {/* Control Bar: Font Size */}
            <View style={[styles.controlBar, { backgroundColor: colors.card }]}>
              <AppText color={colors.primary} style={{ marginBottom: 6 }}>
                حجم الخط
              </AppText>

              <Slider
                style={{ flex: 1, marginHorizontal: 12 }}
                minimumValue={18}
                maximumValue={50}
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
            </View>

            <ScrollView
              style={styles.ayahScroll}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            >
              {Object.values(surahGroups).map(
                (ayahList: any[], index: number) => {
                  const firstAyah = ayahList[0];
                  const isTawbah = firstAyah.surah.number === 9;

                  return (
                    <View key={index} style={{ marginBottom: 24 }}>
                      <AppText
                        font="duaBoldFont"
                        align="center"
                        color={colors.primary}
                        size={40}
                        marginBottom={20}
                      >
                        {firstAyah.surah.name}
                      </AppText>

                      {firstAyah.numberInSurah === 1 && !isTawbah && (
                        <Text
                          style={[styles.basmala, { color: colors.primary }]}
                        >
                          ﷽
                        </Text>
                      )}

                      <AnimatedText
                        style={[
                          styles.ayahText,
                          {
                            fontSize: fontAnim,
                            lineHeight: lineHeightAnim,
                            color: colors.text,
                          },
                        ]}
                      >
                        {ayahList.map((ayah: any, i: number) => {
                          const cleanedText = ayah.text
                            .replace(
                              "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
                              ""
                            )
                            .trim();
                          return (
                            <Text key={i}>
                              {cleanedText}{" "}
                              <AnimatedText
                                style={[
                                  styles.ayahNumber,
                                  {
                                    color: colors.notification,
                                    fontSize: ayahNumberSize,
                                  },
                                ]}
                              >
                                ﴿{ayah.numberInSurah}﴾{" "}
                              </AnimatedText>
                            </Text>
                          );
                        })}
                      </AnimatedText>
                    </View>
                  );
                }
              )}
            </ScrollView>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.pageNumber, { color: colors.text }]}>
            صفحة {pageNumber}
          </Text>
          <View style={styles.navButtons}>
            <TouchableOpacity
              onPress={() => {
                if (pageNumber < 604) {
                  navigation.navigate("PageView", {
                    pageNumber: pageNumber + 1,
                  });
                }
              }}
              style={[styles.navButton, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="chevron-back" size={22} color="#fff" />
              <Text style={styles.navButtonText}>الصفحة التالية</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                if (pageNumber > 1) {
                  navigation.navigate("PageView", {
                    pageNumber: pageNumber - 1,
                  });
                }
              }}
              style={[
                styles.navButton,
                { backgroundColor: colors.primary },
                pageNumber <= 1 && { opacity: 0.5 },
              ]}
              disabled={pageNumber <= 1}
            >
              <Text style={styles.navButtonText}>الصفحة السابقة</Text>
              <Ionicons name="chevron-forward" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: 0,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  mainContent: {
    flex: 1,
  },
  card: {
    padding: 18,
    borderRadius: 16,
    marginBottom: 20,
    marginTop: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    maxWidth: "90%",
    justifyContent: "center",
    alignSelf: "center",
  },
  controlBar: {
    marginHorizontal: 4,
    marginBottom: 12,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  basmala: {
    fontSize: 50,
    fontFamily: "QuranFont",
    textAlign: "center",
  },
  ayahScroll: {
    maxHeight: 600,
    marginTop: 8,
  },
  ayahText: {
    fontFamily: "QuranFont",
    textAlign: "center",
  },
  ayahNumber: {
    // size is animated in-line
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
    backgroundColor: "transparent",
  },
  pageNumber: {
    textAlign: "center",
    fontSize: 16,
    marginBottom: 12,
  },
  navButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  navButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  navButtonText: {
    color: "#fff",
    fontSize: 16,
    marginHorizontal: 6,
    fontWeight: "600",
  },
});

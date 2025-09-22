import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Platform,
} from "react-native";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { RootStackParamList } from "../types/navigation";
// ⬇️ use native stack types (matches your navigator)
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import Header from "../components/HomeScreen/Header";
import AppText from "../components/AppText";
// ⬇️ typed theme (gives colors.gradient, textSecondary, etc.)
import { useAppTheme } from "../hooks/useAppTheme";

type Surah = { number: number; name: string };

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "PageView">;

const { width } = Dimensions.get("window");
const H_PADDING = 32;
const GUTTER = 12;
const CARD_SIZE = (width - H_PADDING - GUTTER) / 2;

export default function SurahList() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<NavigationProp>();
  const { colors, dark } = useAppTheme();

  useEffect(() => {
    let mounted = true;
    axios
      .get("https://api.alquran.cloud/v1/surah")
      .then((res) => mounted && setSurahs(res.data.data))
      .catch(console.error)
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const goToSurahPage = useCallback(
    async (surahNumber: number) => {
      try {
        const res = await axios.get(
          `https://api.alquran.cloud/v1/ayah/${surahNumber}:1`
        );
        const page = res.data.data.page;
        navigation.navigate("PageView", { pageNumber: page });
      } catch (err) {
        console.error("❌ Failed to fetch page number", err);
      }
    },
    [navigation]
  );

  const data = useMemo(() => surahs, [surahs]);

  return (
    <>
      <Header />
      <LinearGradient
        // if your theme sets gradient `as const`, this line is fine:
        colors={colors.gradient as [string, string]}
        // otherwise, a safe local cast:
        // colors={colors.gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={styles.safeArea}>
          <StatusBar
            barStyle={dark ? "light-content" : "dark-content"}
            backgroundColor={colors.background}
          />

          {/* Title */}
            <AppText
              color={colors.primary}
              align="center"
              marginBottom={12}
              size={30}
              font="lightFont"
            >
              فهرس القرآن
            </AppText>
            <AppText
              color={colors.text}
              align="center"
              size={16}
              font="lightFont"
              marginBottom={20}
              paddingHorizontal={20}
              lineHeight={25}
            >
              اختر سورة للانتقال إلى صفحة المصحف
            </AppText>

          {/* Loading */}
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <Animated.FlatList
              data={data}
              keyExtractor={(item) => String(item.number)}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.list}
              columnWrapperStyle={styles.rowWrapper}
              initialNumToRender={20}
              windowSize={10}
              removeClippedSubviews
              renderItem={({ item, index }) => (
                <Card
                  index={index}
                  number={item.number}
                  name={item.name}
                  onPress={() => goToSurahPage(item.number)}
                />
              )}
              ListFooterComponent={<View style={{ height: 12 }} />}
            />
          )}
        </SafeAreaView>
      </LinearGradient>
    </>
  );
}

/** --- Card --- */
function Card({
  index,
  number,
  name,
  onPress,
}: {
  index: number;
  number: number;
  name: string;
  onPress: () => void;
}) {
  const fade = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(12)).current;
  const press = useRef(new Animated.Value(1)).current;
  const { colors, dark } = useAppTheme(); // typed theme here too

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 300,
        delay: index * 20,
        useNativeDriver: true,
      }),
      Animated.spring(translate, {
        toValue: 0,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, translate, index]);

  const onPressIn = () =>
    Animated.spring(press, { toValue: 0.98, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(press, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        opacity: fade,
        transform: [{ translateY: translate }, { scale: press }],
      }}
    >
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        android_ripple={{
          color: dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)",
        }}
        style={[styles.card, { backgroundColor: colors.card }]}
      >
        {/* Number badge */}
        <View style={[styles.numberBadge, { backgroundColor: colors.primary }]}>
          <AppText font="duaBoldFont" align="center" size={18} color="#fff">
            {number}
          </AppText>
        </View>

        {/* Name */}
        <AppText
          font="duaBoldFont"
          size={30}
          align="center"
          color={colors.text}
          numberOfLines={1}
        >
          {name}
        </AppText>

        {/* Subtle bottom gradient */}
        <LinearGradient
          colors={[
            "transparent",
            dark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.04)",
          ]}
          style={styles.cardGradient}
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, paddingTop: Platform.select({ ios: 80, android: 80 }), },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { paddingHorizontal: 16, paddingBottom: 16 },
  rowWrapper: { justifyContent: "space-between", marginBottom: GUTTER },
  card: {
    width: CARD_SIZE,
    height: 92,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
      },
      android: { elevation: 4 },
    }),
    alignItems: "center",
    justifyContent: "center",
  },
  numberBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    height: 30,
    minWidth: 30,
    borderRadius: 15,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cardGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 28,
  },
});

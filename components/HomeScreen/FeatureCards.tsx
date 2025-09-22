import React, { useMemo } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Pressable,
  Platform,
  Animated,
} from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import * as Animatable from "react-native-animatable";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types/navigation";
import AppText from "../AppText";

const { width } = Dimensions.get("window");
const cardSize = (width - 48) / 2;

type FeatureItem = {
  title: string;
  screen: keyof RootStackParamList;
  params?: RootStackParamList[keyof RootStackParamList];
  icon: keyof typeof Ionicons.glyphMap;
  badge?: string;
  disabled?: boolean;
  gradient?: [string, string];
};

const features: FeatureItem[] = [
  {
    title: "المصحف الشريف",
    screen: "SurahList",
    icon: "book-outline",
    gradient: ["#3b82f6", "#60a5fa"],
  },
  {
    title: "الاستماع للقرآن",
    screen: "ReciterListScreen",
    icon: "musical-notes-outline",
    badge: "تم اضافة قراء جدد",
    gradient: ["#22c55e", "#4ade80"],
  },
  {
    title: "مفاتيح الجنان",
    screen: "MafatihScreen",
    icon: "leaf-outline",
    gradient: ["#f97316", "#fb923c"],
  },
  {
    title: "الاستماع للأدعية",
    screen: "DuaListScreen",
    icon: "headset-outline",
    gradient: ["#a855f7", "#c084fc"],
  },
];

export default function FeatureCards() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, dark } = useTheme();

  const rows = useMemo(() => {
    const r: FeatureItem[][] = [];
    for (let i = 0; i < features.length; i += 2) r.push(features.slice(i, i + 2));
    return r;
  }, []);

  return (
    <View style={styles.container}>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((item, index) => (
            <Animatable.View
              key={item.title}
              animation="fadeInUp"
              delay={rowIndex * 160 + index * 100}
              duration={500}
              useNativeDriver
            >
              <Card
                item={item}
                onPress={() => {
                  if (!item.disabled) navigation.navigate(item.screen, item.params as any);
                }}
                dark={dark}
                colors={colors}
              />
            </Animatable.View>
          ))}
          {row.length < 2 && <View style={[styles.cardPlaceholder, { width: cardSize }]} />}
        </View>
      ))}
    </View>
  );
}

function Card({
  item,
  onPress,
  dark,
  colors,
}: {
  item: FeatureItem;
  onPress: () => void;
  dark: boolean;
  colors: any;
}) {
  const scale = React.useRef(new Animated.Value(1)).current;

  const handleIn = () =>
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, friction: 6 }).start();
  const handleOut = () =>
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 6 }).start();

const baseBg = dark
  ? rgba(colors.card, 0.7)      // dark mode = semi-transparent card background
  : rgba("#000000", 0.4);      // light mode = subtle dark overlay for contrast

const borderCol = dark
  ? rgba("#ffffff", 0.1)        // light border in dark mode
  : rgba("#000000", 0.25);       // darker border in light mode


  return (
    <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
      <LinearGradient
        colors={item.gradient ?? ["#64748b", "#94a3b8"]}
        start={{ x: 0, y: 1 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      {/* Glass overlay for modern look */}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          { backgroundColor: baseBg, borderColor: borderCol, borderWidth: 1 },
        ]}
      />

      <Pressable
        onPress={onPress}
        onPressIn={handleIn}
        onPressOut={handleOut}
        android_ripple={{ color: rgba("#000", 0.08) }}
        style={styles.pressable}
        disabled={item.disabled}
      >
        {/* Icon chip */}
        <View style={styles.iconWrap}>
          <LinearGradient
            colors={[rgba("#000", 0.18), rgba("#000", 0.05)]}
            style={styles.iconGrad}
          />
          <Ionicons name={item.icon} size={40} color="#fff" />
        </View>

        {/* Title */}
        <View style={styles.titleWrap}>
          <AppText font="lightFont" size={20} color="white" align="center">
            {item.title}
          </AppText>
        </View>

        {/* Badge */}
        {item.badge && (
          <View style={styles.badge}>
            <AppText color="white" size={12}>
              {item.badge}
            </AppText>
          </View>
        )}

        {/* Disabled overlay */}
        {item.disabled && (
          <View style={styles.disabledOverlay}>
            <AppText font="boldFont" size={28} color="white">
              🔒
            </AppText>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 16,
  },
  card: {
    width: cardSize,
    height: cardSize,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
    // soft shadow / elevation
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6,
  },
  pressable: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: Platform.OS === "ios" ? 0.5 : 0,
    borderColor: rgba("#fff", 0.2),
  },
  iconGrad: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
  },
  titleWrap: { paddingHorizontal: 6 },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: rgba("#000", 0.25),
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: rgba("#fff", 0.3),
  },
  disabledOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardPlaceholder: {
    height: cardSize,
    opacity: 0,
  },
});

// --- helpers ---
function rgba(hex: string, alpha: number) {
  // accepts #RRGGBB or #RGB or already rgba()
  if (hex.startsWith("rgba") || hex.startsWith("rgb")) return hex;
  const c = hex.replace("#", "");
  const parse = (s: string) => parseInt(s, 16);
  let r = 0, g = 0, b = 0;
  if (c.length === 3) {
    r = parse(c[0] + c[0]);
    g = parse(c[1] + c[1]);
    b = parse(c[2] + c[2]);
  } else if (c.length >= 6) {
    r = parse(c.slice(0, 2));
    g = parse(c.slice(2, 4));
    b = parse(c.slice(4, 6));
  }
  return `rgba(${r},${g},${b},${alpha})`;
}

import React from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import Headers from "../components/HomeScreen/Header";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Linking, Pressable } from "react-native";

import AppText from "../components/AppText";
import { useAppTheme } from "../hooks/useAppTheme"; // ⬅️ typed hook
import type { ExtendedTheme } from "../types/theme";

const Divider = ({ color }: { color: string }) => (
  <View
    style={{
      height: StyleSheet.hairlineWidth,
      backgroundColor: color,
      opacity: 0.6,
      marginVertical: 14,
    }}
  />
);

const InfoRow = ({
  icon,
  label,
  value,
  colors,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | React.ReactNode; // allow JSX
  colors: ExtendedTheme["colors"];
}) => (
  <View style={styles.infoRow}>
    <View style={styles.infoRowLeft}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText
        size={14}
        color={colors.textSecondary}
        style={{ paddingHorizontal: 8 }}
      >
        {label}
      </AppText>
    </View>
    {typeof value === "string" ? (
      <AppText size={16} color={colors.text} font="boldFont">
        {value}
      </AppText>
    ) : (
      value
    )}
  </View>
);

export default function AboutScreen() {
  const { colors } = useAppTheme(); // ⬅️ typed theme

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Headers />

      {/* Gradient Hero */}
      <LinearGradient
        colors={colors.gradient as [string, string]}
        style={styles.hero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.heroIconWrap}>
          <Ionicons name="book-outline" size={30} color={colors.primary} />
        </View>
        <AppText
          size={24}
          color={colors.primary}
          align="center"
          font="boldFont"
          style={{ marginBottom: 6 }}
        >
          حول التطبيق
        </AppText>
        <AppText size={14} color={colors.textSecondary} align="center">
          تجربة قراءة واستماع للقرآن الكريم مع الأدعية وأوقات الصلاة
        </AppText>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Dedication */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              shadowColor: colors.border,
              paddingVertical: 16,
            },
          ]}
        >
          <AppText align="center" size={14} color={colors.textSecondary}>
            يُهدى ثواب هذا العمل إلى روح المرحوم{" "}
            <AppText color={colors.primary} font="boldFont">
              آدم الترابي
            </AppText>{" "}
            وأرواح جميع المؤمنين والمؤمنات.
          </AppText>
        </View>

        {/* Info Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, shadowColor: colors.border },
          ]}
        >
          <AppText size={16} color={colors.text} align="center">
            هذا التطبيق يقدم تجربة روحانية متكاملة لقراءة القرآن والاستماع إليه،
            مع الوصول إلى الأدعية (مفاتيح الجنان) وأوقات الصلاة بدقّة.
          </AppText>

          <Divider color={colors.border} />

          <InfoRow
            icon="pricetag-outline"
            label="الإصدار"
            value="1.0.0"
            colors={colors}
          />
          <InfoRow
            icon="person-circle-outline"
            label="المطوّر"
            value={
              <Pressable
                onPress={() => Linking.openURL("https://matmood.netlify.app")}
              >
                <AppText color={colors.primary} font="boldFont">
                  محمود الترابي
                </AppText>
              </Pressable>
            }
            colors={colors}
          />
          <InfoRow
            icon="checkmark-done-outline"
            label="الميزات"
            value="قرآن • أدعية • أوقات الصلاة"
            colors={colors}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 16;

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 80 },
  hero: {
    paddingTop: 18,
    paddingBottom: 24,
    paddingHorizontal: 20,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    margin: 20,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6, // Android shadow
  },
  heroIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  content: { paddingHorizontal: 20, paddingBottom: 28 },
  card: {
    padding: 18,
    borderRadius: CARD_RADIUS,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  infoRowLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
});

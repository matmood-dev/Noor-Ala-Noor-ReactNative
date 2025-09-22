// screens/SettingsScreen.tsx
import React, { useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  View,
  Switch,
  Modal,
  Pressable,
} from "react-native";
import Headers from "../components/HomeScreen/Header";
import Ionicons from "react-native-vector-icons/Ionicons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../types/navigation";

import AppText from "../components/AppText";
import { useThemeContext } from "../context/ThemeContext";
import { useAppTheme } from "../hooks/useAppTheme";
import { usePrayerMode } from "../hooks/usePrayerMode";

export default function SettingsScreen() {
  type NavigationProp = NativeStackNavigationProp<
    RootStackParamList,
    "Settings"
  >;
  const navigation = useNavigation<NavigationProp>();
  const { colors } = useAppTheme();
  const { mode: themeMode, toggleTheme } = useThemeContext();
  const isDark = themeMode === "dark";

  const { mode: prayerMode, setMode: setPrayerMode } = usePrayerMode("shia");

  const [pickerOpen, setPickerOpen] = useState(false);

  const openPicker = () => setPickerOpen(true);
  const closePicker = () => setPickerOpen(false);

  const choose = (m: "shia" | "sunni") => {
    setPrayerMode(m);
    closePicker();
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Headers />
      <AppText
        color={colors.primary}
        align="center"
        marginBottom={12}
        size={30}
        font="lightFont"
      >
        الإعدادات 
      </AppText>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Theme toggle */}
        <TouchableOpacity
          style={[
            styles.settingItem,
            { backgroundColor: colors.card, shadowColor: colors.border },
          ]}
          activeOpacity={0.8}
          onPress={toggleTheme}
        >
          <Ionicons
            name={isDark ? "sunny-outline" : "moon-outline"}
            size={22}
            color={colors.primary}
          />
          <View style={{ flex: 1 }}>
            <AppText
              color={colors.text}
              size={18}
              font="lightFont"
              style={{ paddingHorizontal: 10 }}
            >
              الوضع {isDark ? "النهاري" : "الليلي"}
            </AppText>
            <AppText
              color={colors.textSecondary}
              size={12}
              font="lightFont"
              style={{ paddingHorizontal: 10 }}
            >
              اضغط للتبديل بين الوضعين
            </AppText>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.border }}
            thumbColor={isDark ? colors.primary : "#fff"}
          />
        </TouchableOpacity>

        {/* Prayer madhhab selector (opens modal) */}
        <TouchableOpacity
          style={[
            styles.settingItem,
            { backgroundColor: colors.card, shadowColor: colors.border },
          ]}
          activeOpacity={0.8}
          onPress={openPicker}
        >
          <Ionicons name="time-outline" size={22} color={colors.primary} />
          <View style={{ flex: 1, paddingHorizontal: 10 }}>
            <AppText color={colors.text} size={18} font="lightFont">
              طريقة مواقيت الصلاة
            </AppText>
            <AppText color={colors.textSecondary} size={12} font="lightFont">
              {prayerMode === "shia" ? "شيعي" : "سني"}
            </AppText>
          </View>
          <Ionicons
            name="chevron-back"
            size={20}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* About */}
        <TouchableOpacity
          style={[
            styles.settingItem,
            { backgroundColor: colors.card, shadowColor: colors.border },
          ]}
          activeOpacity={0.8}
          onPress={() => navigation.navigate("About")}
        >
          <Ionicons
            name="information-circle-outline"
            size={22}
            color={colors.primary}
          />
          <AppText
            color={colors.text}
            size={18}
            font="lightFont"
            style={{ paddingHorizontal: 10 }}
          >
            حول التطبيق
          </AppText>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal: Prayer Mode Picker */}
      <Modal
        visible={pickerOpen}
        transparent
        animationType="fade"
        onRequestClose={closePicker}
      >
        <Pressable style={styles.scrim} onPress={closePicker} />
        <View style={[styles.sheet, { backgroundColor: colors.card }]}>
          <AppText
            color={colors.text}
            size={18}
            align="center"
            style={{ marginBottom: 12 }}
          >
            اختر طريقة المواقيت
          </AppText>

          <OptionRow
            label="المذهب الشيعي"
            selected={prayerMode === "shia"}
            onPress={() => choose("shia")}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <OptionRow
            label="المذهب السني"
            selected={prayerMode === "sunni"}
            onPress={() => choose("sunni")}
            colors={colors}
          />

          <TouchableOpacity
            onPress={closePicker}
            style={[styles.cancelBtn, { borderColor: colors.border }]}
          >
            <AppText align="center" color={colors.textSecondary} size={14}>
              إلغاء
            </AppText>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function OptionRow({
  label,
  selected,
  onPress,
  colors,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  colors: any;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.optionRow, { backgroundColor: "transparent" }]}
      activeOpacity={0.8}
    >
      <AppText
        color={colors.text}
        size={16}
        style={{ flex: 1, textAlign: "right" }}
      >
        {label}
      </AppText>
      <Ionicons
        name={selected ? "radio-button-on" : "radio-button-off"}
        size={22}
        color={selected ? colors.primary : colors.textSecondary}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 90 },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  scrim: {
    flex: 1,
    backgroundColor: "#00000066",
  },
  sheet: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24,
    padding: 16,
    borderRadius: 16,
    // shadow (iOS)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    // elevation (Android)
    elevation: 8,
  },
  optionRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: 8,
    opacity: 0.6,
  },
  cancelBtn: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  pills: { flexDirection: "row", gap: 8 }, // (kept if you reuse elsewhere)
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
});

import React from "react";
import { View, Image, StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import { Menu, Sun, Moon } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { RootDrawerParamList } from "../../types/navigation";
import { useThemeContext } from "../../context/ThemeContext";

export default function Header() {
  type NavigationProp = DrawerNavigationProp<RootDrawerParamList>;
  const navigation = useNavigation<NavigationProp>();

  const { colors } = useTheme();
  const { mode, toggleTheme } = useThemeContext();

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.card }]} // theme card bg
    >
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border }, // theme border
        ]}
      >
        {/* Left: theme toggle */}
        <TouchableOpacity onPress={toggleTheme}>
          {mode === "dark" ? (
            <Sun size={22} color={colors.primary} />
          ) : (
            <Moon size={22} color={colors.text} />
          )}
        </TouchableOpacity>

        {/* Center: logo */}
        <Image
          source={require("../../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />

        {/* Right: drawer menu */}
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Menu size={26} color={colors.text} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    zIndex: 1000,
    position: "absolute",
    width: "100%",
  },
  header: {
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 60,
  },
  logo: {
    width: 120,
    height: 40,
  },
});

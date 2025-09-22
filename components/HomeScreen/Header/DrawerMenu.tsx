import React from "react";
import { I18nManager, StyleSheet, View, Image } from "react-native";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
} from "@react-navigation/drawer";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import type { DrawerContentComponentProps } from "@react-navigation/drawer";
import { useTheme } from "@react-navigation/native";

// screens
import HomeScreen from "../../../screens/HomeScreen";
import SurahList from "../../../screens/SurahList";
import SettingsScreen from "../../../screens/SettingsScreen";
import AboutScreen from "../../../screens/AboutScreen";
import PrayerTimeScreen from "../../../screens/PrayerTimeScreen";
import ReciterListScreen from "../../../screens/ListenToQuranScreen/ReciterListScreen";
import SurahAudioScreen from "../../../screens/ListenToQuranScreen/SurahAudioScreen";
import FullAudioPlayerScreen from "../../../screens/ListenToQuranScreen/FullAudioPlayerScreen";
import MafatihScreen from "../../../screens/MafatihScreen";
import DuaListScreen from "../../../screens/ListenToDuaScreen/DuaListScreen";
import DuaPlayerScreen from "../../../screens/ListenToDuaScreen/DuaPlayerScreen";

// ✅ use Drawer types
import { RootDrawerParamList } from "../../../types/navigation";

import MafatihStack from "../../../navigation/MafatihStack";

const Drawer = createDrawerNavigator<RootDrawerParamList>();

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { colors, dark } = useTheme();
  const currentRoute = props.state.routeNames[props.state.index];

  const drawerItems = [
    { label: "الرئيسية", icon: "home-outline", screen: "HomeScreen" },
    { label: "المصحف الشريف", icon: "book-outline", screen: "SurahList" },
    {
      label: "الاستماع للقرآن",
      icon: "headset-outline",
      screen: "ReciterListScreen",
    },
    { label: "مفاتيح الجنان", icon: "book-outline", screen: "MafatihScreen" },
    {
      label: "الاستماع للأدعية", // ✅ New entry
      icon: "musical-notes-outline", // 🎵 Ionicons icon
      screen: "DuaListScreen",
    },
    { label: "مواقيت الصلاة", icon: "time-outline", screen: "PrayerTime" },
    { label: "الإعدادات", icon: "settings-outline", screen: "Settings" }
  ];

  return (
    <LinearGradient colors={(colors as any).gradient} style={{ flex: 1 }}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.drawerContent}
      >
        <View style={styles.header}>
          <Image
            source={require("../../../assets/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {drawerItems.map((item, index) => {
          const isActive = currentRoute === item.screen;
          return (
            <DrawerItem
              key={index}
              label={item.label}
              onPress={() => props.navigation.navigate(item.screen as never)}
              labelStyle={[
                styles.label,
                { color: isActive ? colors.primary : colors.text },
                isActive && { fontFamily: "normalFont" },
              ]}
              style={[
                isActive && {
                  backgroundColor: dark ? "#2c2323" : "#f8eee7",
                  borderRightWidth: 5,
                  borderRightColor: colors.primary,
                },
              ]}
              icon={({ size }) => (
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={size}
                  color={
                    isActive ? colors.primary : (colors as any).textSecondary
                  }
                />
              )}
            />
          );
        })}
      </DrawerContentScrollView>
    </LinearGradient>
  );
}

export default function DrawerMenu() {
  return (
    <Drawer.Navigator
      {...({ id: "RootDrawer" } as any)}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerPosition: I18nManager.isRTL ? "left" : "right",
        headerShown: false,
      }}
    >
      <Drawer.Screen name="HomeScreen" component={HomeScreen} />
      <Drawer.Screen name="SurahList" component={SurahList} />
      <Drawer.Screen name="PrayerTime" component={PrayerTimeScreen} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
      <Drawer.Screen name="About" component={AboutScreen} />
      <Drawer.Screen name="ReciterListScreen" component={ReciterListScreen} />
      <Drawer.Screen name="MafatihScreen" component={MafatihStack} />
      <Drawer.Screen name="DuaListScreen" component={DuaListScreen} />
      <Drawer.Screen name="DuaPlayerScreen" component={DuaPlayerScreen} />

      {/* Hidden (but still inside Drawer context) */}
      <Drawer.Screen
        name="SurahAudioScreen"
        component={SurahAudioScreen}
        options={{ drawerItemStyle: { display: "none" } }}
      />
      <Drawer.Screen
        name="FullAudioPlayerScreen"
        component={FullAudioPlayerScreen}
        options={{ drawerItemStyle: { display: "none" } }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  drawerContent: { paddingTop: 80 },
  header: { alignItems: "center", marginBottom: 30 },
  logo: { width: 100, height: 40 },
  label: { textAlign: "right", fontSize: 16, fontFamily: "lightFont" },
});

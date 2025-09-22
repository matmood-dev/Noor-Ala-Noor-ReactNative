// App.tsx
import { useEffect, useState } from "react";
import { I18nManager, LogBox, View } from "react-native";
import * as Font from "expo-font";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import DrawerMenu from "./components/HomeScreen/Header/DrawerMenu";
import PageView from "./screens/PageView";

import { AudioProvider } from "./context/AudioContext";
import MiniPlayer from "./screens/ListenToQuranScreen/components/MiniPlayer";
import { rootNavigationRef } from "./navigation/rootNavigation";
import { ThemeProvider, useThemeContext } from "./context/ThemeContext";
import { RootStackParamList } from "./types/navigation";

import DuaListScreen from "./screens/ListenToDuaScreen/DuaListScreen";
import DuaPlayerScreen from "./screens/ListenToDuaScreen/DuaPlayerScreen";

const RootStack = createNativeStackNavigator<RootStackParamList>();

LogBox.ignoreLogs([
  "Require cycle:",
  "VirtualizedLists should never be nested",
]);

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    if (!I18nManager.isRTL) {
      I18nManager.allowRTL(true);
    }

    Font.loadAsync({
      QuranFont: require("./assets/fonts/ScheherazadeNew-Regular.ttf"),
      lightFont: require("./assets/fonts/Rubik-Light.ttf"),
      normalFont: require("./assets/fonts/Rubik-Regular.ttf"),
      boldFont: require("./assets/fonts/Rubik-Medium.ttf"),
      duaLightFont: require("./assets/fonts/Lateef-ExtraLight.ttf"),
      duaNormalFont: require("./assets/fonts/Lateef-Regular.ttf"),
      duaBoldFont: require("./assets/fonts/Lateef-SemiBold.ttf"),
    }).then(() => setFontsLoaded(true));
  }, []);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AudioProvider>
          <ThemeProvider>
            <NavigationWrapper />
          </ThemeProvider>
        </AudioProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

function NavigationWrapper() {
  const { theme } = useThemeContext();

  return (
    <NavigationContainer ref={rootNavigationRef} theme={theme}>
      <View style={{ flex: 1 }}>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {/* 👇 Drawer container only */}
          <RootStack.Screen name="Main" component={DrawerMenu} />

          {/* 👇 Any stack-only screens go here */}
          <RootStack.Screen name="PageView" component={PageView} />

          <RootStack.Screen name="DuaListScreen" component={DuaListScreen} />
          <RootStack.Screen
            name="DuaPlayerScreen"
            component={DuaPlayerScreen}
          />
        </RootStack.Navigator>

        {/* Global mini player */}
        <MiniPlayer />
      </View>
    </NavigationContainer>
  );
}

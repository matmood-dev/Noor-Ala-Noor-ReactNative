// navigation/MafatihStack.tsx
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MafatihStackParamList } from "../types/navigation";

import MafatihScreen from "../screens/MafatihScreen";
import DuasListScreen from "../screens/MafatihScreen/DuasListScreen";
import DuaDetailScreen from "../screens/MafatihScreen/DuaDetailScreen";

import DuaListScreen from "../screens/ListenToDuaScreen/DuaListScreen";
import DuaPlayerScreen from "../screens/ListenToDuaScreen/DuaPlayerScreen";

const Stack = createNativeStackNavigator<MafatihStackParamList>();

export default function MafatihStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MafatihScreen" component={MafatihScreen} />
      <Stack.Screen name="DuasListScreen" component={DuasListScreen} />
      <Stack.Screen name="DuaDetailScreen" component={DuaDetailScreen} />
      <Stack.Screen name="DuaAudioListScreen" component={DuaListScreen} />
      <Stack.Screen name="DuaAudioPlayerScreen" component={DuaPlayerScreen} />
    </Stack.Navigator>
  );
}

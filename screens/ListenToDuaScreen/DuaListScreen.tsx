import React, { useMemo } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Platform,
  Pressable,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useTheme } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../../types/navigation";
import AppText from "../../components/AppText";
import { DUAS_AUDIO } from "../../data/duaAudio";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../components/HomeScreen/Header";

type Nav = NativeStackNavigationProp<RootStackParamList, "DuaListScreen">;

export default function DuaListScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, dark } = useTheme();
  const data = useMemo(() => DUAS_AUDIO, []);

  const onSelect = (item: (typeof DUAS_AUDIO)[number]) => {
    navigation.navigate("DuaPlayerScreen", {
      duaId: item.id,
      title: item.title,
      url: item.reciters?.[0]?.url ?? "",
      from: "list",
    });
  };

  return (
    <LinearGradient
      colors={(colors as any).gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <Header />
      <View style={styles.header}>
        <AppText
          color={colors.primary}
          align="center"
          marginBottom={12}
          size={30}
          font="lightFont"
        >
          الاستماع للأدعية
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
          استمع هنا إلى مجموعة من الأدعية والمناجاة والزيارات من مفاتيح الجنان،
        </AppText>
      </View>

      <View style={styles.listWrap}>
        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => onSelect(item)}
              android_ripple={{ color: "rgba(0,0,0,0.06)" }}
              style={[styles.card, { backgroundColor: colors.card }]}
            >
              <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                <Ionicons name="musical-notes" size={18} color="#fff" />
              </View>
              <AppText
                flex={1}
                font="duaBoldFont"
                size={20}
                color={colors.text}
              >
                {item.title}
              </AppText>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.primary}
              />
            </Pressable>
          )}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Platform.OS === "android" ? 140 : 140,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: "transparent",
  },
  listWrap: { flex: 1 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 10,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 2 },
    }),
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});

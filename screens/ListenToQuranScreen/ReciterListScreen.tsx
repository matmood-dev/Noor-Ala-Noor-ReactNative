import React from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Dimensions,
  Platform,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Header from "../../components/HomeScreen/Header";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import ReciterCard from "./ReciterCard";
import AppText from "../../components/AppText";
import { useAppTheme } from "../../hooks/useAppTheme"; // ✅ typed theme

const { width } = Dimensions.get("window");
export const CARD_SIZE = (width - 48) / 2;

const reciters = [
  {
    id: "ar.minshawi",
    name: "محمد المنشاوي",
    image: require("../../assets/reciters/minshawi.jpg"),
  },
  {
    id: "ar.kazemi",
    name: "عامر الكاظمي",
    image: require("../../assets/reciters/kademi.jpg"),
  },
  {
    id: "ar.kjalil",
    name: "خالد الجليل",
    image: require("../../assets/reciters/kjalil.jpg"),
  },
  {
    id: "ar.mrashad",
    name: "محمد رشاد",
    image: require("../../assets/reciters/mrashad.jpg"),
  },
  {
    id: "ar.maher",
    name: "ماهر المعيقلي",
    image: require("../../assets/reciters/maher.jpg"),
  },
  {
    id: "ar.sghamdi",
    name: "سعد الغامدي",
    image: require("../../assets/reciters/sghamdi.jpg"),
  },
  {
    id: "ar.ajmy",
    name: "أحمد العجمي",
    image: require("../../assets/reciters/ajmy.jpg"),
  },
  {
    id: "ar.lahidan",
    name: "محمد اللحيدان",
    image: require("../../assets/reciters/lahidan.jpg"),
  },
  {
    id: "ar.mrayan",
    name: "محمد ريان",
    image: require("../../assets/reciters/mrayan.jpg"),
  },
];

type RootStackParamList = {
  SurahAudioScreen: { reciterId: string; reciterName: string };
  ReciterListScreen: undefined;
  FullAudioPlayerScreen: {
    surahName: string;
    reciterId: string;
    reciterName: string;
  };
};

export default function ReciterListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, dark } = useAppTheme(); // ✅ typed (has textSecondary, gradient)

  const handleSelect = (reciterId: string, reciterName: string) => {
    navigation.navigate("SurahAudioScreen", { reciterId, reciterName });
  };

  return (
    <LinearGradient
      colors={colors.gradient as [string, string]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <Header />
      <View style={styles.container}>
        <AppText
          color={colors.primary}
          align="center"
          marginBottom={12}
          size={30}
          font="lightFont"
        >
          اختر القارئ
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
          استمع لتلاوة القارئ الذي تختاره
        </AppText>

        <FlatList
          data={reciters}
          keyExtractor={(item) => item.id}
          numColumns={3}
          contentContainerStyle={{ paddingBottom: 28 }}
          columnWrapperStyle={{
            justifyContent: "flex-start",
            margin: 5,
            gap: 8,
          }}
          renderItem={({ item, index }) => (
            <ReciterCard item={item} index={index} onSelect={handleSelect} />
          )}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.select({ ios: 130, android: 130 }),
    paddingHorizontal: 16,
  },
});

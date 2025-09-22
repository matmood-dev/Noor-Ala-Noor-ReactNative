import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import Headers from "../components/HomeScreen/Header";
import { useNavigation, useTheme } from "@react-navigation/native";
import duasSections from "../data/duasSections.json";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { MafatihStackParamList } from "../types/navigation";
import AppText from "../components/AppText";

type NavProp = NativeStackNavigationProp<MafatihStackParamList, "MafatihScreen">;

export default function MafatihScreen() {
  const navigation = useNavigation<NavProp>();
  const { colors, dark } = useTheme();

  return (
    <LinearGradient
      colors={dark ? [colors.background, colors.card] : ["#fdfcfb", "#f3e7d9"]}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Headers />
        <AppText color={colors.primary} align="center" marginBottom={12} size={30} font="lightFont">
          مفاتيح الجنان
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
          تجد هنا أكمل كتاب يضم جميع أدعية ومناجاة وزيارات مفاتيح الجنان التي
          بإمكانك الوصول إلى أي دعاء تريده من خلال فهرس سهل الاستعمال.
        </AppText>

        <ScrollView contentContainerStyle={styles.content}>
          {duasSections.map((section, sectionIndex) => (
            <View key={sectionIndex} style={styles.section}>
              <AppText
                borderBottomColor={colors.border}
                borderBottomWidth={2}
                marginBottom={25}
                font="lightFont"
                size={20}
                align="center"
                width="70%"
                paddingBottom={10}
                color={colors.text}
              >
                {section.title}
              </AppText>

              <View style={styles.grid}>
                {section.items.map((dua, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.card,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                    onPress={() => {
                      if (dua.duas) {
                        navigation.navigate("DuasListScreen", {
                          title: dua.title,
                          items: dua.duas,
                        });
                      }
                    }}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        { backgroundColor: dark ? "#374151" : "#f0e3d7" },
                      ]}
                    >
                      <MaterialIcons name={dua.icon as any} size={20} color={colors.primary} />
                    </View>
                    <View style={styles.textContainer}>
                      <AppText color={colors.text} size={18} font="lightFont" lineHeight={25} align="center">
                        {dua.title}
                      </AppText>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 80 },
  content: { paddingBottom: 40 },
  section: { marginBottom: 30, paddingHorizontal: 16 },
  grid: { flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "space-between" },
  card: {
    width: "48%",
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  textContainer: { flex: 1, alignItems: "center" },
});
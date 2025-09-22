import React, { useMemo, useRef, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  Platform,
  Pressable,
  Animated,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import {
  RouteProp,
  useRoute,
  useNavigation,
  useTheme,
} from "@react-navigation/native";
import { RootStackParamList } from "../../types/navigation";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import AppText from "../../components/AppText";

type DuasListRouteProp = RouteProp<RootStackParamList, "DuasListScreen">;
type NavProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get("window");
const H_PADDING = 16;
const CARD_GUTTER = 10;
const CARD_WIDTH = width - H_PADDING * 2;

export default function DuasListScreen() {
  const route = useRoute<DuasListRouteProp>();
  const navigation = useNavigation<NavProp>();
  const { colors, dark } = useTheme();
  const { title, items } = route.params;

  const data = useMemo(() => items ?? [], [items]);

  return (
    <LinearGradient
      colors={
        dark
          ? [colors.background, colors.card]
          : ["#fdfcfb", "#f7f0e8", "#f3e7d9"]
      }
      style={{ flex: 1 }}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={dark ? "light-content" : "dark-content"} />

        {/* Header */}
        <View style={styles.headerSection}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <LinearGradient
              colors={[colors.primary, colors.border]}
              style={styles.backButtonGradient}
            >
              <MaterialIcons name="arrow-back" size={24} color="#ffffff" />
            </LinearGradient>
          </TouchableOpacity>

          <LinearGradient
            colors={[colors.primary, colors.notification]}
            style={styles.titleContainer}
          >
            <AppText color="white" font="lightFont" size={26} align="center">
              {title}
            </AppText>
            <View style={styles.titleUnderline} />
          </LinearGradient>
        </View>

        {/* List */}
        <Animated.FlatList
          data={data}
          keyExtractor={(_, i) => String(i)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <DuaRow
              index={index}
              title={item.title}
              header={item.header}
              text={item.text}
              text2={item.text2}
              onPress={() =>
                navigation.navigate("DuaDetailScreen", {
                  title: item.title,
                  header: item.header,
                  text: item.text || "",
                  text2: item.text2 || "",
                })
              }
            />
          )}
          ListFooterComponent={<View style={{ height: 24 }} />}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

/** Single row (animated card) */
function DuaRow({
  index,
  title,
  onPress,
}: {
  index: number;
  title: string;
  header?: string;
  text?: string;
  text2?: string;
  onPress: () => void;
}) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(10)).current;
  const press = useRef(new Animated.Value(1)).current;
  const { colors } = useTheme();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 260,
        delay: index * 35,
        useNativeDriver: true,
      }),
      Animated.spring(slide, {
        toValue: 0,
        friction: 9,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, slide, index]);

  const onPressIn = useCallback(() => {
    Animated.spring(press, {
      toValue: 0.98,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, [press]);

  const onPressOut = useCallback(() => {
    Animated.spring(press, {
      toValue: 1,
      friction: 7,
      useNativeDriver: true,
    }).start();
  }, [press]);

  return (
    <Animated.View
      style={{
        opacity: fade,
        transform: [{ translateY: slide }, { scale: press }],
        marginBottom: CARD_GUTTER,
      }}
    >
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        android_ripple={{ color: "rgba(107,76,59,0.08)" }}
        style={[styles.card, { backgroundColor: colors.card }]}
      >
        {/* Top sheen */}
        <LinearGradient
          colors={["rgba(0,0,0,0.02)", "transparent"]}
          style={styles.cardSheen}
        />

        {/* Number badge */}
        <View style={styles.numberContainer}>
          <LinearGradient
            colors={[colors.border, colors.primary]}
            style={styles.numberCircle}
          >
            <AppText align="center" color={colors.text} font="boldFont" size={15}>
              {index + 1}
            </AppText>
          </LinearGradient>
        </View>

        {/* Title */}
        <View style={styles.textContainer}>
          <AppText
            color={colors.text}
            font="lightFont"
            size={20}
            align="center"
            numberOfLines={2}
          >
            {title}
          </AppText>
        </View>

        {/* Chevron */}
        <View style={styles.arrowContainer}>
          <MaterialIcons
            name="keyboard-arrow-left"
            size={24}
            color={colors.primary}
            style={{ opacity: 0.75 }}
          />
        </View>

        {/* Bottom divider accent */}
        <View
          style={[styles.bottomAccent, { backgroundColor: colors.border }]}
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  headerSection: {
    paddingHorizontal: H_PADDING,
    marginBottom: 20,
  },
  backButton: {
    position: "absolute",
    top: 10,
    left: H_PADDING,
    zIndex: 1,
    borderRadius: 25,
    overflow: "hidden",
  },
  backButtonGradient: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  titleContainer: {
    paddingVertical: 20,
    paddingHorizontal: 50,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  titleUnderline: {
    width: 60,
    height: 3,
    backgroundColor: "#ffffff",
    borderRadius: 2,
    marginTop: 8,
    opacity: 0.8,
  },
  listContent: {
    paddingHorizontal: H_PADDING,
    paddingBottom: 16,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: "hidden",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 3 },
    }),
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  cardSheen: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 16,
  },
  numberContainer: {
    marginLeft: 12,
  },
  numberCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 2 },
    }),
  },
  textContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 10,
  },
  arrowContainer: {
    marginRight: 2,
  },
  bottomAccent: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
  },
});

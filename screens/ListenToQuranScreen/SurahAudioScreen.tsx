// screens/ListenToQuranScreen/SurahAudioScreen.tsx
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
  StatusBar,
  Platform,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "@react-navigation/native";
import { RootStackParamList } from "../../types/navigation"; // 👈 use your central type
import { useAudio } from "../../context/AudioContext";
import AppText from "../../components/AppText";

type Props = NativeStackScreenProps<RootStackParamList, "SurahAudioScreen">;

type Surah = { number: number; name: string };

const SurahAudioScreen: React.FC<Props> = ({ navigation, route }) => {
  const { reciterId, reciterName } = route.params;
  const { play, isLoading } = useAudio();
  const { colors, dark } = useTheme();

  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("https://api.alquran.cloud/v1/surah")
      .then((res) => res.json())
      .then((data) => mounted && setSurahs(data.data))
      .catch(console.error)
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const handlePlay = useCallback(
    async (surahNumber: number, surahName: string) => {
      await play(surahNumber, reciterId, reciterName, surahName);
      navigation.navigate("FullAudioPlayerScreen", {
        surahName,
        surahNumber, // 👈 allowed by the updated type
        reciterId,
        reciterName,
        autoplay: true,
      });
    },
    [navigation, play, reciterId, reciterName]
  );

  const data = useMemo(() => surahs, [surahs]);

  const renderItem = useCallback(
    ({ item, index }: { item: Surah; index: number }) => (
      <SurahRow
        index={index}
        item={item}
        onPress={() => handlePlay(item.number, item.name)}
        disabled={isLoading}
      />
    ),
    [handlePlay, isLoading]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={dark ? "light-content" : "dark-content"}
        backgroundColor={colors.card}
      />

      {/* Header */}
      <LinearGradient
        colors={(colors as any).gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Pressable
          onPress={() => navigation.navigate("ReciterListScreen")}
          style={[
            styles.backButton,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
          android_ripple={{ color: "rgba(107,76,59,0.16)", borderless: false }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </Pressable>

        <AppText color={colors.text} align="center" font="lightFont" size={18}>
          السور بصوت: {reciterName}
        </AppText>
      </LinearGradient>

      {/* List */}
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          key={reciterId}
          data={data}
          keyExtractor={(item) => String(item.number)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

export default SurahAudioScreen;

/** ---- Row Card ---- */
function SurahRow({
  item,
  index,
  onPress,
  disabled = false,
}: {
  item: Surah;
  index: number;
  onPress: () => void;
  disabled?: boolean;
}) {
  const fade = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(10)).current;
  const press = useRef(new Animated.Value(1)).current;
  const { colors } = useTheme();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 260,
        delay: index * 12,
        useNativeDriver: true,
      }),
      Animated.spring(translate, {
        toValue: 0,
        friction: 9,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, translate, index]);

  const onPressIn = () =>
    Animated.spring(press, { toValue: 0.98, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(press, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        opacity: fade,
        transform: [{ translateY: translate }, { scale: press }],
      }}
    >
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={onPress}
        android_ripple={{ color: "rgba(0,0,0,0.06)" }}
        style={[styles.card, { backgroundColor: colors.card }]}
        disabled={disabled}
      >
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <AppText font="boldFont" size={15} align="center" color="#fff">
            {item.number}
          </AppText>
        </View>

        <AppText flex={1} font="duaBoldFont" size={30} color={colors.text}>
          {item.name}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === "android" ? 50 : 88,
    paddingBottom: 18,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    backgroundColor: "transparent",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 6 },
      },
      android: { elevation: 3 },
    }),
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "android" ? 40 : 70,
    left: 16,
    zIndex: 10,
    height: 40,
    width: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    padding: 16,
    paddingTop: 12,
    paddingBottom: 24,
  },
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
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

import type { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Main: NavigatorScreenParams<RootDrawerParamList>;
  PageView: { pageNumber: number };
  ReciterListScreen: undefined;
  SurahList: undefined;
  MafatihScreen: undefined;
  FullAudioPlayerScreen: {
    reciterId: string;
    reciterName: string;
    surahName?: string;
    surahKey?: string; // optional
    surahNumber?: number; // optional
    autoplay?: boolean;
  };
  SurahAudioScreen: {
    reciterId: string;
    reciterName: string;
  };
  PrayerTime: undefined;
  Settings: undefined;
  About: undefined;
  HomeScreen: undefined;

  DuasScreen: undefined;
  DuasListScreen: {
    title: string;
    items: {
      title: string;
      header?: string;
      text?: string;
      text2?: string;
    }[];
  };
  DuaDetailScreen: {
    title: string;
    header?: string;
    text: string;
    text2?: string;
  };
  DuaListScreen: undefined;
  DuaPlayerScreen: {
    duaId: string;
    title: string;
    url: string; // direct mp3 (or local require)
    from?: "list" | "detail"; // ✅ narrowed
  };
};

// Screens inside the Drawer
export type RootDrawerParamList = {
  HomeScreen: undefined;
  SurahList: undefined;
  MafatihScreen: undefined;
  PrayerTime: undefined;
  Settings: undefined;
  About: undefined;
  ReciterListScreen: undefined;

  // Hidden in Drawer UI but navigable:
  SurahAudioScreen: {
    reciterId: string;
    reciterName: string;
  };
  FullAudioPlayerScreen: {
    reciterId: string;
    reciterName: string;
    surahName?: string;
    surahKey?: string; // optional
    surahNumber?: number; // optional
    autoplay?: boolean;
  };
  DuaPlayerScreen: {
    duaId: string;
    title: string;
    url: string;
    from?: "list" | "detail"; // ✅ narrowed
  };
};

export type MafatihStackParamList = {
  MafatihScreen: undefined;
  DuasListScreen: {
    title: string;
    items: { title: string; header?: string; text?: string; text2?: string }[];
  };
  DuaDetailScreen: {
    title: string;
    header?: string;
    text: string;
    text2?: string;
  };
};

import rawData from "./duasAudio.json";

// If you use local images, map avatar keys -> local require()
export const RECITER_AVATARS: Record<string, any> = {
  SayedMohamedHashemi: require("../assets/readers/SayedMohamedHashemi.jpg"),
  SayedMostafaMosawi: require("../assets/readers/SayedMostafaMosawi.jpg"),
  MahdiSamawati: require("../assets/readers/MahdiSamawati.jpg"),
  BassemKarbalae: require("../assets/readers/BassemKarbalae.jpg"),
  AmerKadumi: require("../assets/reciters/kademi.jpg"),
  AmarKenani: require("../assets/readers/AmarKenani.jpg"),
  MurtadaGuresh: require("../assets/readers/MurtadaGuresh.jpg"),
  AbdHay: require("../assets/readers/AbdHay.jpg"),
  AliHamadi: require("../assets/readers/AliHamadi.jpg"),
  MaythamTammar: require("../assets/readers/MaythamTammar.jpg"),
  HussainGareeb: require("../assets/readers/HussainGareeb.jpg"),
  SalehShaikh: require("../assets/readers/SalehShaikh.jpg"),
  MohsenFarhaman: require("../assets/readers/MohsenFarhaman.jpg"),
  AliBoHamad: require("../assets/readers/AliBoHamad.jpg"),
  MahdiSahwan: require("../assets/readers/MahdiSahwan.jpg"),
  SayedMahdiMenory: require("../assets/readers/SayedMahdiMenory.jpg"),
  SadiqAhngeran: require("../assets/readers/SadiqAhngeran.jpg"),
  HaidarKhafaji: require("../assets/readers/HaidarKhafaji.jpg"),
  AliMdlj: require("../assets/readers/AliMdlj.webp"),
  MahmoodKaremi: require("../assets/readers/MahmoodKaremi.jpg"),
  MohammedMeer: require("../assets/readers/MohammedMeer.jpg"),
  AliJufairy: require("../assets/readers/AliJufairy.jpg"),
  GahtanBdairy: require("../assets/readers/GahtanBdairy.jpg"),
  SalehDurazi: require("../assets/readers/SalehDurazi.jpg"),
  HussainDawood: require("../assets/readers/HussainDawood.jpg"),
  HassanNowroz: require("../assets/readers/HassanNowroz.jpg"),
  AblRaoofAnsari: require("../assets/readers/AblRaoofAnsari.jpg"),
  MahdiMerdamad: require("../assets/readers/MahdiMerdamad.jpg"),
  SayedMohamedSafi: require("../assets/readers/SayedMohamedSafi.webp"),
  DawoodSalman: require("../assets/readers/DawoodSalman.jpg"),
};

export type DuaReciter = {
  id: string;
  name: string;
  url: string;
  avatar?: string;      // key into RECITER_AVATARS
  avatarUrl?: string;   // optional remote URL alternative
};

export type DuaAudio = {
  id: string;
  title: string;
  reciters: DuaReciter[];
};

export const DUAS_AUDIO: DuaAudio[] = rawData as DuaAudio[];
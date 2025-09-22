import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import TrackPlayer, { AppKilledPlaybackBehavior, Capability, Event, State, Track } from "react-native-track-player";
import { getSurahUrl } from "../utils/audioLinks";

type PlayArgs =
  | { type: "quran"; surah: string | number; reciterId: string; reciterName: string; displayName?: string; }
  | { type: "dua"; duaId: string; url: string; reciterId: string; reciterName: string; displayName: string; from?: "list" | "detail"; };

type AudioContextType = {
  isPlaying: boolean;
  isLoading: boolean;
  duration: number; // ms
  position: number; // ms
  currentId: string | null;
  currentTitle: string;
  currentDuaId: string | null;
  currentDuaFrom: "list" | "detail" | null;
  reciterId: string;
  reciterName: string;
  play: (args: PlayArgs, opts?: { force?: boolean }) => Promise<void>;
  pause: () => Promise<void>;
  toggle: () => Promise<void>;
  seekTo: (millis: number) => Promise<void>;
  stop: () => Promise<void>;
};

const Ctx = createContext<AudioContextType | null>(null);
export const useAudio = () => useContext(Ctx)!;

function makeId(args: PlayArgs) {
  return args.type === "quran"
    ? `q|${args.reciterId}|${args.surah}`
    : `d|${args.reciterId}|${encodeURIComponent(args.url)}`;
}

async function ensurePlayer() {
  // idempotent setup
  try {
    await TrackPlayer.getActiveTrack();
  } catch {
    await TrackPlayer.setupPlayer({ androidAudioContentType: 2 }); // MUSIC
    await TrackPlayer.updateOptions({
      android: { appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification },
      capabilities: [
        Capability.Play, Capability.Pause, Capability.SeekTo,
        Capability.SkipToNext, Capability.SkipToPrevious, Capability.Stop
      ],
      compactCapabilities: [Capability.Play, Capability.Pause, Capability.SkipToNext],
      progressUpdateEventInterval: 0.25
    });
  }
}

export const AudioProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(1);
  const [currentTitle, setCurrentTitle] = useState("");
  const [reciterId, setReciterId] = useState("");
  const [reciterName, setReciterName] = useState("");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [currentDuaId, setCurrentDuaId] = useState<string | null>(null);
  const [currentDuaFrom, setCurrentDuaFrom] = useState<"list" | "detail" | null>(null);
  const lastArgs = useRef<PlayArgs | null>(null);
  const tokenRef = useRef(0);

  // progress ticker
  useEffect(() => {
    let m = true;
    const iv = setInterval(async () => {
      if (!m) return;
      const p = await TrackPlayer.getProgress();
      setPosition(Math.max(0, Math.floor(p.position * 1000)));
      setDuration(Math.max(1, Math.floor(p.duration * 1000)));
    }, 250);
    return () => { m = false; clearInterval(iv); };
  }, []);

  // state listener
  useEffect(() => {
    const sub = TrackPlayer.addEventListener(Event.PlaybackState, ({ state }) => {
      setIsPlaying(state === State.Playing);
    });
    return () => sub.remove();
  }, []);

  const play = async (args: PlayArgs, opts?: { force?: boolean }) => {
    const id = makeId(args);
    setIsLoading(true);
    try {
      await ensurePlayer();

      if (!opts?.force && currentId === id) {
        await TrackPlayer.play();
        setIsPlaying(true);
        return;
      }

      tokenRef.current++;
      const my = tokenRef.current;

      // Clear and add single track
      await TrackPlayer.reset();

      const url =
        args.type === "quran"
          ? getSurahUrl(args.reciterId, args.surah)
          : args.url;

      const track: Track = {
        id,
        url,
        title: args.displayName ?? "",
        artist: args.reciterName,
        artwork: undefined // add remote/local artwork if you have it
      };

      setCurrentTitle(track.title || "");
      setReciterId(args.reciterId);
      setReciterName(args.reciterName);
      if (args.type === "dua") {
        setCurrentDuaId(args.duaId);
        setCurrentDuaFrom(args.from ?? "list");
      } else {
        setCurrentDuaId(null);
        setCurrentDuaFrom(null);
      }

      await TrackPlayer.add([track]);
      await TrackPlayer.play();
      if (tokenRef.current !== my) return;
      setCurrentId(id);
      setIsPlaying(true);
      lastArgs.current = args;
    } catch (e) {
      setIsPlaying(false);
      console.warn("RNTP play failed:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const pause = async () => {
    setIsLoading(true);
    try { await TrackPlayer.pause(); setIsPlaying(false); } finally { setIsLoading(false); }
  };

  const toggle = async () => {
    setIsLoading(true);
    try {
      const state = await TrackPlayer.getState();
      if (state === State.Playing) { await TrackPlayer.pause(); setIsPlaying(false); }
      else {
        // if ended, restart
        const prog = await TrackPlayer.getProgress();
        if (prog.duration > 0 && prog.position >= prog.duration - 0.5) {
          await TrackPlayer.seekTo(0);
        }
        await TrackPlayer.play(); setIsPlaying(true);
      }
    } finally { setIsLoading(false); }
  };

  const seekTo = async (millis: number) => {
    setIsLoading(true);
    try { await TrackPlayer.seekTo((millis || 0) / 1000); } finally { setIsLoading(false); }
  };

  const stop = async () => {
    tokenRef.current++;
    try { await TrackPlayer.stop(); await TrackPlayer.reset(); }
    finally {
      setIsPlaying(false); setPosition(0); setDuration(1);
      setCurrentId(null); setCurrentTitle("");
      setReciterId(""); setReciterName("");
      setCurrentDuaId(null); setCurrentDuaFrom(null);
      lastArgs.current = null;
    }
  };

  return (
    <Ctx.Provider value={{
      isPlaying, isLoading, duration, position,
      currentId, currentTitle, currentDuaId, currentDuaFrom,
      reciterId, reciterName, play, pause, toggle, seekTo, stop
    }}>
      {children}
    </Ctx.Provider>
  );
};

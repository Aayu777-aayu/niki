import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type BirthdayState = {
  name: string;
  subtitle: string;
  ageBadge: string;
  songTitle: string;
  songArtist: string;
  songUri: string | null;
  heroPhoto: string | null;
  balloonMessages: string[];
  carouselPhotos: (string | null)[];
  carouselCaptions: string[];
  letterOpen: string;
  letterBody: string;
  letterClose: string;
  reasons: string[];
  promises: string[];
  secretMessage: string;
  closingMessage: string;
  closingFrom: string;
  locked: boolean;
  pin: string | null;
};

const DEFAULT_STATE: BirthdayState = {
  name: "Niki",
  subtitle: "forever my favourite person",
  ageBadge: "18th birthday",
  songTitle: "add your song below",
  songArtist: 'tap "edit song"',
  songUri: null,
  heroPhoto: null,
  balloonMessages: [
    "You are the best thing that ever happened to me",
    "I fall more in love with you every single day",
    "Your smile is my favourite place in the world",
    "Being with you feels like home",
    "You make everything brighter just by being there",
    "I am so proud of the person you are",
    "I choose you. Always. Without hesitation.",
    "Happy 18th — here's to forever with you",
  ],
  carouselPhotos: [null, null, null, null, null],
  carouselCaptions: [
    "add a caption for this memory...",
    "add a caption for this memory...",
    "add a caption for this memory...",
    "add a caption for this memory...",
    "add a caption for this memory...",
  ],
  letterOpen: "My dearest Niki,",
  letterBody:
    "Happy 18th birthday, my love. Today is entirely yours — a day the world pauses to celebrate the most remarkable person I know.\n\nWatching you grow into who you are has been one of the greatest gifts of my life. Your laugh, your heart, your soul — everything about you leaves me in awe every single day.\n\n18 feels like the beginning of everything beautiful. And I want to be there for all of it.",
  letterClose: "Yours, always",
  reasons: [
    "The way you light up every room without even trying",
    "How you always know exactly what to say",
    "Your laugh — it's the best sound in the world",
    "The way you make ordinary moments feel magical",
    "Simply everything — I could fill a thousand pages",
  ],
  promises: [
    "To always make you feel seen, heard, and loved",
    "To be your biggest supporter in everything you chase",
    "To choose you, every single day, for as long as you'll have me",
    "To never stop finding new reasons to fall in love with you",
  ],
  secretMessage:
    "I think about you every single day. You are the person I want to grow with, laugh with, and love for the rest of my life. Happy 18th — this is just the beginning of us.",
  closingMessage: "Happy 18th, Niki",
  closingFrom: "from your love",
  locked: false,
  pin: null,
};

type Ctx = {
  state: BirthdayState;
  update: <K extends keyof BirthdayState>(key: K, value: BirthdayState[K]) => void;
  updateMany: (patch: Partial<BirthdayState>) => void;
  reset: () => void;
};

const BirthdayCtx = createContext<Ctx | null>(null);
const STORAGE_KEY = "niki-birthday-state-v1";

export function BirthdayProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BirthdayState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return;
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as Partial<BirthdayState>;
            setState((prev) => ({ ...prev, ...parsed }));
          } catch {
            // ignore parse errors
          }
        }
        setHydrated(true);
      })
      .catch(() => setHydrated(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const value = useMemo<Ctx>(
    () => ({
      state,
      update: (key, val) => setState((prev) => ({ ...prev, [key]: val })),
      updateMany: (patch) => setState((prev) => ({ ...prev, ...patch })),
      reset: () => setState(DEFAULT_STATE),
    }),
    [state],
  );

  return <BirthdayCtx.Provider value={value}>{children}</BirthdayCtx.Provider>;
}

export function useBirthday() {
  const ctx = useContext(BirthdayCtx);
  if (!ctx) throw new Error("useBirthday must be used inside BirthdayProvider");
  return ctx;
}

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getSampleItemById, SAMPLE_ADDONS, type Lang } from "@/data/catalogue";

export interface CartEntry {
  key: string;
  itemId: string;
  quantity: number;
  breadId?: string;
  spiceId?: string;
  addonIds: string[];
  notes: string;
}

export interface DemoProfile {
  points: number;
  solvedRiddleIds: string[];
  streak: number;
  completedChallengeIds: string[];
  lastQuizItemId: string | null;
}

interface PersistedState {
  lang: Lang;
  cart: CartEntry[];
  profile: DemoProfile;
}

const STORAGE_KEY = "mr-rghif-customer-app-v1";

const DEFAULT_PROFILE: DemoProfile = {
  points: 50,
  solvedRiddleIds: [],
  streak: 1,
  completedChallengeIds: [],
  lastQuizItemId: null,
};

interface AppStoreValue {
  lang: Lang;
  isRtl: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  cart: CartEntry[];
  itemCount: number;
  subtotalSar: number;
  addToCart: (entry: Omit<CartEntry, "key">) => void;
  updateCartQuantity: (key: string, delta: number) => void;
  removeCartItem: (key: string) => void;
  clearCart: () => void;
  profile: DemoProfile;
  recordRiddleSolved: (riddleId: string, points: number) => boolean;
  recordQuizResult: (recommendedItemId: string) => void;
  claimDemoChallenge: (challengeId: string, points: number) => boolean;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function calculateEntryUnitPrice(entry: Pick<CartEntry, "itemId" | "addonIds">): number {
  const item = getSampleItemById(entry.itemId);
  if (!item) return 0;
  const addonsSum = entry.addonIds.reduce((sum, addonId) => {
    const found = SAMPLE_ADDONS.find((a) => a.id === addonId);
    return sum + (found ? found.samplePriceSar : 0);
  }, 0);
  return item.samplePriceSar + addonsSum;
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>("ar");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [profile, setProfile] = useState<DemoProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.lang === "ar" || parsed.lang === "en") setLangState(parsed.lang);
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (parsed.profile && typeof parsed.profile.points === "number") {
          setProfile({ ...DEFAULT_PROFILE, ...parsed.profile });
        }
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = { lang, cart, profile };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [hydrated, lang, cart, profile]);

  const value = useMemo<AppStoreValue>(() => {
    const itemCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
    const subtotalSar = cart.reduce(
      (sum, entry) => sum + calculateEntryUnitPrice(entry) * entry.quantity,
      0,
    );

    return {
      lang,
      isRtl: lang === "ar",
      setLang: (next) => setLangState(next),
      toggleLang: () => setLangState((prev) => (prev === "ar" ? "en" : "ar")),
      cart,
      itemCount,
      subtotalSar,
      addToCart: (input) => {
        const sortedAddons = [...input.addonIds].sort().join(",");
        const key = `${input.itemId}|${input.breadId ?? ""}|${input.spiceId ?? ""}|${sortedAddons}|${input.notes.trim()}`;
        setCart((prev) => {
          const idx = prev.findIndex((e) => e.key === key);
          if (idx >= 0) {
            return prev.map((e, i) => (i === idx ? { ...e, quantity: Math.min(20, e.quantity + input.quantity) } : e));
          }
          return [...prev, { ...input, key }];
        });
      },
      updateCartQuantity: (key, delta) => {
        setCart((prev) =>
          prev
            .map((e) => (e.key === key ? { ...e, quantity: e.quantity + delta } : e))
            .filter((e) => e.quantity > 0),
        );
      },
      removeCartItem: (key) => setCart((prev) => prev.filter((e) => e.key !== key)),
      clearCart: () => setCart([]),
      profile,
      recordRiddleSolved: (riddleId, points) => {
        let awarded = false;
        setProfile((prev) => {
          if (prev.solvedRiddleIds.includes(riddleId)) return prev;
          awarded = true;
          return {
            ...prev,
            points: prev.points + points,
            streak: prev.streak + 1,
            solvedRiddleIds: [...prev.solvedRiddleIds, riddleId],
          };
        });
        return awarded;
      },
      recordQuizResult: (recommendedItemId) => {
        setProfile((prev) => ({ ...prev, lastQuizItemId: recommendedItemId }));
      },
      claimDemoChallenge: (challengeId, points) => {
        let claimed = false;
        setProfile((prev) => {
          if (prev.completedChallengeIds.includes(challengeId)) return prev;
          claimed = true;
          return {
            ...prev,
            points: prev.points + points,
            completedChallengeIds: [...prev.completedChallengeIds, challengeId],
          };
        });
        return claimed;
      },
    };
  }, [lang, cart, profile]);

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppStoreProvider");
  return ctx;
}
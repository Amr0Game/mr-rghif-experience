import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCatalogue, type CatalogueData } from "@/lib/catalogue-service";
import type { Lang } from "@/data/catalogue";

export interface CartEntry {
  key: string;
  itemId: string;
  quantity: number;
  addonIds: string[];
  optionValueIds: string[];
  notes: string;
  breadId?: string;
  spiceId?: string;
}

export interface DemoProfile {
  points: number;
  solvedRiddleIds: string[];
  streak: number;
  completedChallengeIds: string[];
  lastQuizItemId: string | null;
}

interface PersistedState {
  version: 4;
  lang: Lang;
  cart: CartEntry[];
  profile: DemoProfile;
}

interface AppStoreValue {
  lang: Lang;
  isRtl: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  catalogue: CatalogueData | null;
  catalogueLoading: boolean;
  catalogueError: string | null;
  refreshCatalogue: () => Promise<void>;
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

const STORAGE_KEY = "mr-rghif-customer-app-v4";
const LEGACY_STORAGE_KEYS = ["mr-rghif-customer-app-v3", "mr-rghif-customer-app-v2", "mr-rghif-customer-app-v1"];
const MAX_CART_QUANTITY = 20;
const MAX_NOTE_LENGTH = 180;
const MAX_PROFILE_POINTS = 10000;
const MAX_RIDDLE_POINTS = 100;
const MAX_RIDDLE_IDS = 100;
const MAX_CHALLENGE_IDS = 30;

const DEFAULT_PROFILE: DemoProfile = {
  points: 0,
  solvedRiddleIds: [],
  streak: 0,
  completedChallengeIds: [],
  lastQuizItemId: null,
};

const AppStoreContext = createContext<AppStoreValue | null>(null);

function isValidLang(value: unknown): value is Lang {
  return value === "ar" || value === "en";
}

function isValidId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function isValidLocalRecordId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 100 && /^[a-zA-Z0-9_-]+$/.test(value);
}

function normalizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isValidId))].slice(0, 200);
}

function normalizeLocalRecordIds(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isValidLocalRecordId))].slice(0, limit);
}

function normalizePoints(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(MAX_PROFILE_POINTS, Math.max(0, Math.floor(value)));
}

function normalizeProfile(value: unknown): DemoProfile {
  if (!value || typeof value !== "object") return DEFAULT_PROFILE;
  const saved = value as Partial<DemoProfile>;
  return {
    points: normalizePoints(saved.points),
    solvedRiddleIds: normalizeLocalRecordIds(saved.solvedRiddleIds, MAX_RIDDLE_IDS),
    streak: typeof saved.streak === "number" && Number.isFinite(saved.streak) ? Math.max(0, Math.min(365, Math.floor(saved.streak))) : 0,
    completedChallengeIds: normalizeLocalRecordIds(saved.completedChallengeIds, MAX_CHALLENGE_IDS),
    lastQuizItemId: isValidId(saved.lastQuizItemId) ? saved.lastQuizItemId : null,
  };
}
function createCartKey(entry: Pick<CartEntry, "itemId" | "addonIds" | "optionValueIds" | "notes" | "breadId" | "spiceId">): string {
  return JSON.stringify([
    entry.itemId,
    [...entry.addonIds].sort(),
    [...entry.optionValueIds].sort(),
    entry.breadId ?? "",
    entry.spiceId ?? "",
    entry.notes.trim(),
  ]);
}

function normalizeCartEntry(value: unknown): CartEntry | null {
  if (!value || typeof value !== "object") return null;
  const entry = value as Partial<CartEntry>;
  if (!isValidId(entry.itemId) || typeof entry.quantity !== "number" || !Number.isFinite(entry.quantity) || typeof entry.notes !== "string") {
    return null;
  }
  const quantity = Math.min(MAX_CART_QUANTITY, Math.max(1, Math.floor(entry.quantity)));
  const addonIds = normalizeIds(entry.addonIds);
  const optionValueIds = normalizeIds(entry.optionValueIds);
  const breadId = typeof entry.breadId === "string" && entry.breadId.length <= 80 ? entry.breadId : undefined;
  const spiceId = typeof entry.spiceId === "string" && entry.spiceId.length <= 80 ? entry.spiceId : undefined;
  const notes = entry.notes.trim().slice(0, MAX_NOTE_LENGTH);
  const normalized: Omit<CartEntry, "key"> = {
    itemId: entry.itemId,
    quantity,
    addonIds,
    optionValueIds,
    notes,
    ...(breadId !== undefined ? { breadId } : {}),
    ...(spiceId !== undefined ? { spiceId } : {}),
  };
  return { ...normalized, key: createCartKey(normalized) };
}

function normalizeCart(value: unknown): CartEntry[] {
  if (!Array.isArray(value)) return [];
  const unique = new Map<string, CartEntry>();
  for (const rawEntry of value) {
    const entry = normalizeCartEntry(rawEntry);
    if (!entry) continue;
    const existing = unique.get(entry.key);
    if (existing) {
      existing.quantity = Math.min(MAX_CART_QUANTITY, existing.quantity + entry.quantity);
    } else {
      unique.set(entry.key, entry);
    }
  }
  return [...unique.values()];
}

function validateCartEntry(entry: CartEntry, catalogue: CatalogueData): boolean {
  const product = catalogue.products.find((item) => item.id === entry.itemId);
  if (!product) return false;
  const validAddons = new Set(catalogue.addons.map((addon) => addon.id));
  if (entry.addonIds.some((id) => !validAddons.has(id))) return false;
  const selectedValues = new Set(entry.optionValueIds);
  const validValues = new Set(product.option_groups.flatMap((group) => group.values.map((value) => value.id)));
  if ([...selectedValues].some((id) => !validValues.has(id))) return false;
  for (const group of product.option_groups) {
    const selectedCount = group.values.filter((value) => selectedValues.has(value.id)).length;
    if (group.is_required && selectedCount < Math.max(1, group.min_select)) return false;
    if (selectedCount > group.max_select) return false;
  }
  return true;
}

export function calculateEntryUnitPrice(entry: Pick<CartEntry, "itemId" | "addonIds" | "optionValueIds">, catalogue?: CatalogueData | null): number {
  if (!catalogue) return 0;
  const product = catalogue.products.find((item) => item.id === entry.itemId);
  if (!product) return 0;
  const addonTotal = entry.addonIds.reduce((total, id) => {
    const addon = catalogue.addons.find((item) => item.id === id);
    return total + (addon?.price ?? 0);
  }, 0);
  const optionTotal = entry.optionValueIds.reduce((total, id) => {
    const option = product.option_groups.flatMap((group) => group.values).find((value) => value.id === id);
    return total + (option?.price_delta ?? 0);
  }, 0);
  return product.price + addonTotal + optionTotal;
}
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>("ar");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [profile, setProfile] = useState<DemoProfile>(DEFAULT_PROFILE);
  const [catalogue, setCatalogue] = useState<CatalogueData | null>(null);
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState<string | null>(null);

  useEffect(() => {
    try {
      let raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (const key of LEGACY_STORAGE_KEYS) {
          raw = window.localStorage.getItem(key);
          if (raw) break;
        }
      }
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const saved = parsed as Partial<PersistedState>;
          if (isValidLang(saved.lang)) setLangState(saved.lang);
          setCart(normalizeCart(saved.cart));
          setProfile(normalizeProfile(saved.profile));
        }
      }
    } catch {
      setCart([]);
      setProfile(DEFAULT_PROFILE);
    } finally {
      setHydrated(true);
    }
  }, []);

  const refreshCatalogue = async (): Promise<void> => {
    setCatalogueLoading(true);
    setCatalogueError(null);
    try {
      const data = await getCatalogue();
      setCatalogue(data);
      setCart((previous) => normalizeCart(previous).filter((entry) => validateCartEntry(entry, data)));
    } catch (error) {
      setCatalogueError(error instanceof Error ? error.message : "تعذر تحميل الكتالوج.");
    } finally {
      setCatalogueLoading(false);
    }
  };

  useEffect(() => {
    void refreshCatalogue();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (!hydrated) return;
    const payload: PersistedState = {
      version: 4,
      lang,
      cart: normalizeCart(cart),
      profile: normalizeProfile(profile),
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Local storage may be unavailable or full.
    }
  }, [hydrated, lang, cart, profile]);

  const value = useMemo<AppStoreValue>(() => {
    const itemCount = cart.reduce((total, entry) => total + entry.quantity, 0);
    const subtotalSar = cart.reduce((total, entry) => total + calculateEntryUnitPrice(entry, catalogue) * entry.quantity, 0);

    return {
      lang,
      isRtl: lang === "ar",
      setLang: (nextLang) => { if (isValidLang(nextLang)) setLangState(nextLang); },
      toggleLang: () => { setLangState((previous) => (previous === "ar" ? "en" : "ar")); },
      catalogue,
      catalogueLoading,
      catalogueError,
      refreshCatalogue,
      cart,
      itemCount,
      subtotalSar,
      addToCart: (input) => {
        if (!catalogue) return;
        const normalized = normalizeCartEntry({ ...input, key: "" });
        if (!normalized || !validateCartEntry(normalized, catalogue)) return;
        setCart((previous) => {
          const current = normalizeCart(previous);
          const existingIndex = current.findIndex((entry) => entry.key === normalized.key);
          if (existingIndex >= 0) {
            return current.map((entry, index) =>
              index === existingIndex ? { ...entry, quantity: Math.min(MAX_CART_QUANTITY, entry.quantity + normalized.quantity) } : entry,
            );
          }
          return [...current, normalized];
        });
      },
      updateCartQuantity: (key, delta) => {
        if (!Number.isFinite(delta) || delta === 0) return;
        setCart((previous) =>
          normalizeCart(previous)
            .map((entry) => entry.key === key ? { ...entry, quantity: Math.min(MAX_CART_QUANTITY, entry.quantity + Math.trunc(delta)) } : entry)
            .filter((entry) => entry.quantity > 0),
        );
      },
      removeCartItem: (key) => {
        setCart((previous) => normalizeCart(previous).filter((entry) => entry.key !== key));
      },
      clearCart: () => { setCart([]); },
      profile,
      recordRiddleSolved: (riddleId, points) => {
        if (!isValidLocalRecordId(riddleId)) return false;
        if (typeof points !== "number" || !Number.isFinite(points) || points <= 0) return false;
        const safePoints = Math.min(MAX_RIDDLE_POINTS, Math.floor(points));
        let awarded = false;
        setProfile((previous) => {
          if (previous.solvedRiddleIds.includes(riddleId) || previous.solvedRiddleIds.length >= MAX_RIDDLE_IDS || previous.points >= MAX_PROFILE_POINTS) {
            return previous;
          }
          awarded = true;
          return normalizeProfile({
            ...previous,
            points: Math.min(MAX_PROFILE_POINTS, previous.points + safePoints),
            solvedRiddleIds: [...previous.solvedRiddleIds, riddleId],
          });
        });
        return awarded;
      },
      recordQuizResult: (recommendedItemId) => {
        if (!isValidId(recommendedItemId)) return;
        setProfile((previous) => normalizeProfile({ ...previous, lastQuizItemId: recommendedItemId }));
      },
      claimDemoChallenge: (challengeId, points) => {
        if (!isValidLocalRecordId(challengeId) || challengeId !== "ch-riddle") return false;
        if (typeof points !== "number" || !Number.isFinite(points) || points <= 0) return false;
        const safePoints = Math.min(100, Math.floor(points));
        let claimed = false;
        setProfile((previous) => {
          if (previous.completedChallengeIds.includes(challengeId) || previous.solvedRiddleIds.length === 0 || previous.points >= MAX_PROFILE_POINTS) {
            return previous;
          }
          claimed = true;
          return normalizeProfile({
            ...previous,
            points: Math.min(MAX_PROFILE_POINTS, previous.points + safePoints),
            completedChallengeIds: [...previous.completedChallengeIds, challengeId],
          });
        });
        return claimed;
      },
    };
  }, [lang, cart, profile, catalogue, catalogueLoading, catalogueError]);

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStoreValue {
  const context = useContext(AppStoreContext);
  if (!context) throw new Error("useAppStore must be used inside AppStoreProvider");
  return context;
}

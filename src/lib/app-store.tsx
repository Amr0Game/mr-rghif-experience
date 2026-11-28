import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  getSampleItemById,
  SAMPLE_ADDONS,
  type Lang,
} from "@/data/catalogue";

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
  version: 2;
  lang: Lang;
  cart: CartEntry[];
  profile: DemoProfile;
}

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

const STORAGE_KEY = "mr-rghif-customer-app-v2";
const LEGACY_STORAGE_KEY = "mr-rghif-customer-app-v1";

const MAX_CART_QUANTITY = 20;
const MAX_NOTE_LENGTH = 180;

const DEFAULT_PROFILE: DemoProfile = {
  points: 0,
  solvedRiddleIds: [],
  streak: 0,
  completedChallengeIds: [],
  lastQuizItemId: null,
};

export const DATABASE_PRODUCT_IDS: Readonly<Record<string, string>> = {
  "rghif-chicken": "b56ba675-dfe3-452e-c5f2-fd0f4fb130c4",
  "philadelphia-steak": "99911735-2e21-386c-bd22-c5bcb4124e27",
  "sambosa-sandwich": "1fa80761-d488-ed7f-d6cd-b3e6b002be30",
  "liver-sandwich": "c547251a-e76d-dec3-196c-838973841796",
  "tuna-sandwich": "bb3bc801-b65b-a1b1-0ec9-6025868f82bb",
  "hot-dog": "16897cff-9721-ec68-053c-3c39f38662fa",
  "truffle-egg": "45245789-8f64-8041-26bb-fa33fa8effd2",
  "scrambled-egg": "9f50a908-7e21-4eb5-5c50-c30d261d4512",
  "shakshuka": "a7f44509-dc63-d1d8-2689-deb07ab03dc8",
  "halloumi-cheese": "e2d42379-1c58-e6db-6c16-3c493272cec6",
  "labneh-zaatar": "7c95042b-9809-674e-354a-72b5d88017d8",
  "labneh-honey": "cdfd170f-750a-a54c-8d62-64f85f1de794",
  "beans-sandwich": "1c433c43-6ac9-36f0-86c9-8dbc8b4e060f",
  "beans-egg": "4e9db46e-5994-4cfa-4672-b77cde5609a2",

  "box-classic": "6bdbdefd-1820-0d59-7b27-be25bcd259aa",
  "box-super": "eb0ca544-6c3f-c917-0cf0-ae652892668f",

  "side-sauce": "eb72a5cd-0a34-fac7-d27f-3cb6637c82ce",
  "side-spicy": "9f10f8c6-07e1-919f-4788-39f5c2f15b3e",
  "side-cheese": "c2cfce7c-a307-cd12-5f03-04d74a024da0",
  "side-potato": "bb416765-591c-cc96-78b7-3ad37f9f092f",

  "drink-adani": "d3250b66-e57f-1457-6f5d-cd06c191add4",
  "drink-tea": "95f62d3a-228c-5bd0-a4cd-dc2299c00750",
  "drink-milk-tea": "725b3101-4a85-8d82-f05f-8925805a0c6b",
  "drink-soft": "0d516a27-6b94-d890-8d81-a3295d06cceb",
  "drink-water": "4919d8d1-6bb4-383d-0c39-ad27380dc97a",
  "drink-hibiscus": "e5b52308-6d3e-dd51-241f-dea5450958fb",
  "drink-coffee": "18944af5-404c-76d6-90c4-d5ae5fb936f4",
};

export const DATABASE_ADDON_IDS: Readonly<Record<string, string>> = {
  "mr-rghif-sauce": "a81ea6e6-827c-2fd7-b388-28474f2947f2",
  "spicy-sauce": "6898fc63-2cbf-943f-ef11-700d2b3ffbef",
  "american-cheese": "9146a614-8c42-d922-bae8-ca7b4776ab49",
  "sticks-potato": "f2e1dd37-f511-7888-a47d-693917ed5297",
};
export function getDatabaseProductId(itemId: string): string | null {
  return DATABASE_PRODUCT_IDS[itemId] ?? null;
}

export function getDatabaseAddonId(addonId: string): string | null {
  return DATABASE_ADDON_IDS[addonId] ?? null;
}

function isValidLang(value: unknown): value is Lang {
  return value === "ar" || value === "en";
}

function normalizeCartEntry(value: unknown): CartEntry | null {
  if (!value || typeof value !== "object") return null;

  const entry = value as Partial<CartEntry>;

  if (
    typeof entry.itemId !== "string" ||
    !getSampleItemById(entry.itemId) ||
    typeof entry.quantity !== "number" ||
    !Number.isFinite(entry.quantity) ||
    typeof entry.notes !== "string" ||
    !Array.isArray(entry.addonIds)
  ) {
    return null;
  }

  const quantity = Math.min(
    MAX_CART_QUANTITY,
    Math.max(1, Math.floor(entry.quantity)),
  );

  const addonIds = [
    ...new Set(
      entry.addonIds.filter(
        (id): id is string =>
          typeof id === "string" &&
          Object.prototype.hasOwnProperty.call(DATABASE_ADDON_IDS, id),
      ),
    ),
  ];

  const breadId =
    typeof entry.breadId === "string" &&
    ["classic-rghif", "toasted-rghif"].includes(entry.breadId)
      ? entry.breadId
      : undefined;

  const spiceId =
    typeof entry.spiceId === "string" &&
    ["mild", "medium", "bold"].includes(entry.spiceId)
      ? entry.spiceId
      : undefined;

  const notes = entry.notes.trim().slice(0, MAX_NOTE_LENGTH);

  const key = createCartKey({
    itemId: entry.itemId,
    breadId,
    spiceId,
    addonIds,
    notes,
  });

  return {
    key,
    itemId: entry.itemId,
    quantity,
    breadId,
    spiceId,
    addonIds,
    notes,
  };
}

function createCartKey(
  entry: Pick<
    CartEntry,
    "itemId" | "breadId" | "spiceId" | "addonIds" | "notes"
  >,
): string {
  const addons = [...entry.addonIds].sort().join(",");

  return [
    entry.itemId,
    entry.breadId ?? "",
    entry.spiceId ?? "",
    addons,
    entry.notes.trim(),
  ].join("|");
}

function normalizeCart(value: unknown): CartEntry[] {
  if (!Array.isArray(value)) return [];

  const normalized = value
    .map(normalizeCartEntry)
    .filter((entry): entry is CartEntry => entry !== null);

  const unique = new Map<string, CartEntry>();

  for (const entry of normalized) {
    const previous = unique.get(entry.key);

    if (previous) {
      previous.quantity = Math.min(
        MAX_CART_QUANTITY,
        previous.quantity + entry.quantity,
      );
    } else {
      unique.set(entry.key, entry);
    }
  }

  return [...unique.values()];
}

export function calculateEntryUnitPrice(
  entry: Pick<CartEntry, "itemId" | "addonIds">,
): number {
  const item = getSampleItemById(entry.itemId);

  if (!item || !getDatabaseProductId(entry.itemId)) {
    return 0;
  }

  const addonsTotal = entry.addonIds.reduce((sum, addonId) => {
    const addon = SAMPLE_ADDONS.find((candidate) => candidate.id === addonId);

    if (!addon || !getDatabaseAddonId(addonId)) {
      return sum;
    }

    return sum + addon.priceSar;
  }, 0);

  return item.priceSar + addonsTotal;
}

export function AppStoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Lang>("ar");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [profile, setProfile] = useState<DemoProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    try {
      const current = window.localStorage.getItem(STORAGE_KEY);
      const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      const raw = current ?? legacy;

      if (raw) {
        const parsed: unknown = JSON.parse(raw);

        if (parsed && typeof parsed === "object") {
          const saved = parsed as Partial<PersistedState>;

          if (isValidLang(saved.lang)) {
            setLangState(saved.lang);
          }

          setCart(normalizeCart(saved.cart));

          setProfile({
            ...DEFAULT_PROFILE,
            lastQuizItemId:
              typeof saved.profile?.lastQuizItemId === "string"
                ? saved.profile.lastQuizItemId
                : null,
          });
        }
      }
    } catch {
      setCart([]);
      setProfile(DEFAULT_PROFILE);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (!hydrated) return;

    const payload: PersistedState = {
      version: 2,
      lang,
      cart: normalizeCart(cart),
      profile: {
        ...profile,
        points: 0,
        streak: 0,
      },
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, lang, cart, profile]);

  const value = useMemo<AppStoreValue>(() => {
    const itemCount = cart.reduce(
      (sum, entry) => sum + entry.quantity,
      0,
    );

    const subtotalSar = cart.reduce(
      (sum, entry) =>
        sum + calculateEntryUnitPrice(entry) * entry.quantity,
      0,
    );

    return {
      lang,
      isRtl: lang === "ar",

      setLang: (nextLang) => {
        if (isValidLang(nextLang)) {
          setLangState(nextLang);
        }
      },

      toggleLang: () => {
        setLangState((previous) =>
          previous === "ar" ? "en" : "ar",
        );
      },

      cart,
      itemCount,
      subtotalSar,

      addToCart: (input) => {
        const normalized = normalizeCartEntry({
          ...input,
          key: "",
        });

        if (!normalized) return;

        setCart((previous) => {
          const current = normalizeCart(previous);
          const existingIndex = current.findIndex(
            (entry) => entry.key === normalized.key,
          );

          if (existingIndex >= 0) {
            return current.map((entry, index) =>
              index === existingIndex
                ? {
                    ...entry,
                    quantity: Math.min(
                      MAX_CART_QUANTITY,
                      entry.quantity + normalized.quantity,
                    ),
                  }
                : entry,
            );
          }

          return [...current, normalized];
        });
      },

      updateCartQuantity: (key, delta) => {
        if (!Number.isFinite(delta) || delta === 0) return;

        setCart((previous) =>
          normalizeCart(previous)
            .map((entry) =>
              entry.key === key
                ? {
                    ...entry,
                    quantity: Math.min(
                      MAX_CART_QUANTITY,
                      entry.quantity + Math.trunc(delta),
                    ),
                  }
                : entry,
            )
            .filter((entry) => entry.quantity > 0),
        );
      },

      removeCartItem: (key) => {
        setCart((previous) =>
          normalizeCart(previous).filter(
            (entry) => entry.key !== key,
          ),
        );
      },

      clearCart: () => {
        setCart([]);
      },

      profile,

      recordRiddleSolved: (_riddleId, _points) => {
        return false;
      },

      recordQuizResult: (recommendedItemId) => {
        setProfile((previous) => ({
          ...previous,
          lastQuizItemId: recommendedItemId,
        }));
      },

      claimDemoChallenge: (_challengeId, _points) => {
        return false;
      },
    };
  }, [lang, cart, profile]);

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreValue {
  const context = useContext(AppStoreContext);

  if (!context) {
    throw new Error(
      "useAppStore must be used inside AppStoreProvider",
    );
  }

  return context;
}

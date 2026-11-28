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

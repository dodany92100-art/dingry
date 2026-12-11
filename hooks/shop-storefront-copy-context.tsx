"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { parseCatalogFilter, type CatalogCategory, type CatalogFilter } from "@/lib/catalog-category";
import {
  DEFAULT_SHOP_STOREFRONT_COPY,
  normalizeShopStorefrontCopy,
  type ShopStorefrontCopyConfig,
} from "@/lib/shop-storefront-copy";

let cachedCopy: ShopStorefrontCopyConfig | null = null;
let inflight: Promise<ShopStorefrontCopyConfig> | null = null;

export function invalidateShopStorefrontCopyCache(): void {
  cachedCopy = null;
}

async function fetchShopStorefrontCopy(): Promise<ShopStorefrontCopyConfig> {
  if (cachedCopy) return cachedCopy;
  if (inflight) return inflight;
  inflight = fetch("/api/shop/storefront-copy", { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) return normalizeShopStorefrontCopy(null);
      const payload = (await response.json()) as { copy?: ShopStorefrontCopyConfig };
      const next = normalizeShopStorefrontCopy(payload.copy ?? null);
      cachedCopy = next;
      return next;
    })
    .catch(() => normalizeShopStorefrontCopy(null))
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

type ShopStorefrontCopyContextValue = {
  copy: ShopStorefrontCopyConfig;
  loaded: boolean;
  adminAdjust: boolean;
  catalogTabLabel: (tab: string, i18nLabel: (tab: string) => string) => string;
  categorySectionLabel: (category: CatalogCategory, i18nLabel: string) => string;
  saveCopy: (patch: Partial<ShopStorefrontCopyConfig>) => Promise<{ ok: true } | { ok: false; error: string }>;
  saving: boolean;
};

const ShopStorefrontCopyContext = createContext<ShopStorefrontCopyContextValue | null>(null);

type ProviderProps = {
  children: ReactNode;
  adminAdjust?: boolean;
};

export function ShopStorefrontCopyProvider({ children, adminAdjust = false }: ProviderProps) {
  const [copy, setCopy] = useState<ShopStorefrontCopyConfig>(
    cachedCopy ?? DEFAULT_SHOP_STOREFRONT_COPY,
  );
  const [loaded, setLoaded] = useState(cachedCopy !== null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetchShopStorefrontCopy().then((next) => {
      if (!cancelled) {
        setCopy(next);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const catalogTabLabel = useCallback(
    (tab: string, i18nLabel: (tab: string) => string): string => {
      const filter = parseCatalogFilter(tab);
      const override = copy.catalog[filter]?.trim();
      if (override) return override;
      return i18nLabel(tab);
    },
    [copy.catalog],
  );

  const categorySectionLabel = useCallback(
    (category: CatalogCategory, i18nLabel: string): string => {
      const override = copy.catalog[category]?.trim();
      if (override) return override;
      return i18nLabel;
    },
    [copy.catalog],
  );

  const saveCopy = useCallback(
    async (
      patch: Partial<ShopStorefrontCopyConfig>,
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      if (!adminAdjust || saving) {
        return { ok: false, error: "Session admin requise sur la vitrine." };
      }
      setSaving(true);
      try {
        const response = await fetch("/api/admin/shop/storefront-copy", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          credentials: "include",
          body: JSON.stringify(patch),
        });
        if (!response.ok) {
          let error = "Enregistrement impossible.";
          if (response.status === 401) {
            error = "Session expirée — reconnecte-toi sur le CRM (code TOTP).";
          } else if (response.status === 404) {
            error =
              "Enregistrement bloqué par l’hôte boutique — passe par le CRM (Vitrine → Textes) ou reconnecte-toi.";
          } else if (response.status === 503) {
            error = "Stockage indisponible (Supabase non configuré).";
          }
          try {
            const data = (await response.json()) as { error?: string };
            if (typeof data.error === "string" && data.error.trim()) error = data.error.trim();
          } catch {
            /* corps vide */
          }
          return { ok: false, error };
        }
        const payload = (await response.json()) as { copy?: ShopStorefrontCopyConfig };
        if (!payload.copy) return { ok: false, error: "Réponse serveur incomplète." };
        const next = normalizeShopStorefrontCopy(payload.copy);
        cachedCopy = next;
        setCopy(next);
        return { ok: true };
      } catch {
        return { ok: false, error: "Réseau ou navigateur a bloqué la requête." };
      } finally {
        setSaving(false);
      }
    },
    [adminAdjust, saving],
  );

  const value = useMemo<ShopStorefrontCopyContextValue>(
    () => ({
      copy,
      loaded,
      adminAdjust,
      catalogTabLabel,
      categorySectionLabel,
      saveCopy,
      saving,
    }),
    [adminAdjust, catalogTabLabel, categorySectionLabel, copy, loaded, saveCopy, saving],
  );

  return <ShopStorefrontCopyContext.Provider value={value}>{children}</ShopStorefrontCopyContext.Provider>;
}

export function useShopStorefrontCopy(): ShopStorefrontCopyContextValue {
  const ctx = useContext(ShopStorefrontCopyContext);
  if (!ctx) {
    return {
      copy: cachedCopy ?? DEFAULT_SHOP_STOREFRONT_COPY,
      loaded: cachedCopy !== null,
      adminAdjust: false,
      catalogTabLabel: (_tab, i18nLabel) => i18nLabel(_tab),
      categorySectionLabel: (_category, i18nLabel) => i18nLabel,
      saveCopy: async () => ({ ok: false, error: "Hors contexte vitrine admin." }),
      saving: false,
    };
  }
  return ctx;
}
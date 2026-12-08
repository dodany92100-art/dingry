import { personalizationPreviewLabel } from "@/lib/shop-view";

export type CustomBannerCity = {
  id: string;
  /** Libellé du sélecteur (ex. « Marseille »). */
  label: string;
  /** Photo de fond — null tant qu’elle n’est pas sur R2. */
  background: string | null;
  /** Valeur atelier / datalist (ex. « MARSEILLE »). */
  suggestion: string;
};

/** Villes bandeau atelier + suggestions modale (une seule source). */
/** Ordre vitrine : Paris en tête, puis Marseille, Lyon, etc. */
export const CUSTOM_BANNER_CITIES: readonly CustomBannerCity[] = [
  { id: "paris", label: "Paris", background: null, suggestion: "PARIS" },
  { id: "marseille", label: "Marseille", background: null, suggestion: "MARSEILLE" },
  { id: "lyon", label: "Lyon", background: null, suggestion: "LYON" },
  { id: "toulouse", label: "Toulouse", background: null, suggestion: "TOULOUSE" },
  { id: "nice", label: "Nice", background: null, suggestion: "NICE" },
  { id: "rennes", label: "Rennes", background: null, suggestion: "RENNES" },
  { id: "lille", label: "Lille", background: null, suggestion: "LILLE" },
];

/** Onglet texte libre dans le bandeau atelier (state local, sans API). */
export const CUSTOM_BANNER_TAB_CUSTOM = "custom" as const;

export type CustomBannerTabId = CustomBannerCity["id"] | typeof CUSTOM_BANNER_TAB_CUSTOM;

export const CUSTOM_BANNER_ATELIER_TABS: readonly CustomBannerTabId[] = [
  ...CUSTOM_BANNER_CITIES.map((city) => city.id),
  CUSTOM_BANNER_TAB_CUSTOM,
];

export const CUSTOM_BANNER_SUGGESTED_CITIES: readonly string[] = CUSTOM_BANNER_CITIES.map(
  (city) => city.suggestion,
);

/** Libellé par défaut à l’ouverture du configurateur atelier (sans ville bandeau). */
export const DEFAULT_ATELIER_CONFIGURATOR_LABEL = "MARSEILLE";

/** Affichage bandeau : pas de virgule avant « avec » (copie admin ou i18n). */
export function formatPersoBannerSubtitle(text: string): string {
  return text.replace(/,\s*(?=avec\b)/iu, " ").replace(/\s{2,}/g, " ").trim();
}

export const CUSTOM_BANNER_COPY = {
  eyebrow: "CUSTOM • CONFIGURATEUR",
  title: "À chaque ville sa Dingry",
  subtitle: "Personnalise ton tee-shirt avec le nom de ta ville",
  cityField: "Choisis ta ville",
  citySearchPlaceholder: "Rechercher une ville…",
  cta: "Personnaliser →",
} as const;

/** Correspondance ville bandeau depuis la saisie (label, suggestion ou préfixe). */
export function matchBannerCityFromQuery(query: string): CustomBannerCity | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  const exact = CUSTOM_BANNER_CITIES.find(
    (city) =>
      city.id === normalized ||
      city.label.toLowerCase() === normalized ||
      city.suggestion.toLowerCase() === normalized,
  );
  if (exact) return exact;
  return (
    CUSTOM_BANNER_CITIES.find(
      (city) =>
        city.label.toLowerCase().startsWith(normalized) ||
        city.suggestion.toLowerCase().startsWith(normalized),
    ) ?? null
  );
}

/** Texte transmis au configurateur (majuscules, 28 car. max). */
export function bannerConfiguratorInitialLabel(cityLabel: string): string {
  return personalizationPreviewLabel(cityLabel);
}

/** Fond : ville → visuel admin → aucun (dégradé CSS). */
export function resolveCustomBannerBackground(
  cityBackground: string | null | undefined,
  adminImageUrl: string,
): string | null {
  const fromCity = cityBackground?.trim();
  if (fromCity) return fromCity;
  const fromAdmin = adminImageUrl.trim();
  if (fromAdmin) return fromAdmin;
  return null;
}

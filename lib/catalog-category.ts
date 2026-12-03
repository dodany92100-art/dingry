/** Slugs catalogue boutique. Le CRM garde ses libellés (`Tee`, `Hoodie`…) : on normalise ici. */
export const CATALOG_CATEGORIES = [
  "hoodies",
  "hoodie-zip",
  "sweats",
  "t-shirts",
  "jersey",
  "pants",
  "crop-top",
  "caps",
] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORIES)[number];

/** Slugs CRM — inchangés en base ; regroupés sous l’onglet vitrine T-shirts. */
export const CATALOG_CROP_TOP_SLUG = "crop-top" satisfies CatalogCategory;
export const CATALOG_JERSEY_SLUG = "jersey" satisfies CatalogCategory;

const CATALOG_VITRINE_HIDDEN_SLUGS = new Set<CatalogCategory>([
  CATALOG_CROP_TOP_SLUG,
  CATALOG_JERSEY_SLUG,
]);

/** Ordre vitrine barre + blocs « Collections » (Hoodies → Accessoires). */
export const CATALOG_VITRINE_CATEGORY_SLUGS = [
  "hoodies",
  "hoodie-zip",
  "t-shirts",
  "sweats",
  "pants",
  "caps",
] as const satisfies readonly CatalogCategory[];

export const CATALOG_TEE_FAMILY_SLUGS = [
  "t-shirts",
  CATALOG_CROP_TOP_SLUG,
  CATALOG_JERSEY_SLUG,
] as const satisfies readonly CatalogCategory[];

export function isTeeFamilyCatalogSlug(slug: CatalogCategory): boolean {
  return (CATALOG_TEE_FAMILY_SLUGS as readonly string[]).includes(slug);
}

/** Onglet tête de barre : toutes marques, toutes catégories. */
export const CATALOG_FILTER_ALL_BRANDS = "all-brands" as const;

export type CatalogFilter = typeof CATALOG_FILTER_ALL_BRANDS | "all" | CatalogCategory;

const CATEGORY_SET = new Set<string>(CATALOG_CATEGORIES);

const ALIASES: Record<string, CatalogCategory> = {
  tee: "t-shirts",
  "t shirts": "t-shirts",
  "t-shirts": "t-shirts",
  hoodies: "hoodies",
  hoodie: "hoodies",
  "hoodies zippes": "hoodie-zip",
  "hoodie zippé": "hoodie-zip",
  "hoodie zippe": "hoodie-zip",
  hoodzip: "hoodie-zip",
  crewnecks: "sweats",
  crewneck: "sweats",
  jerseys: "jersey",
  "crop tops": "crop-top",
  "crop top": "crop-top",
  "crop-tops": "crop-top",
  croptop: "crop-top",
  crop: "crop-top",
  pants: "pants",
  pant: "pants",
  pantalon: "pants",
  pantalons: "pants",
  caps: "caps",
  cap: "caps",
  jersey: "jersey",
  sweat: "sweats",
  sweats: "sweats",
  "hoodie-zip": "hoodie-zip",
  zip: "hoodie-zip",
  "crop-top": "crop-top",
};

function slugKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** `null` = catégorie absente ou inconnue (produit orphelin, visible seulement dans Tout). */
export function normalizeCatalogCategory(value: unknown): CatalogCategory | null {
  if (typeof value !== "string") return null;
  const key = slugKey(value);
  if (!key) return null;
  return ALIASES[key] ?? (CATEGORY_SET.has(key) ? (key as CatalogCategory) : null);
}

function escapeRegExpFragment(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Cherche un alias catalogue dans un titre ou pavé (famille CRM, filtres boutique). */
export function matchCatalogCategoryInText(text: string): CatalogCategory | null {
  const raw = text.trim();
  if (raw.length < 2) return null;
  const ordered = Object.entries(ALIASES).sort((a, b) => b[0].length - a[0].length);
  for (const [alias, category] of ordered) {
    const pattern = alias
      .split(/\s+/)
      .map((part) => escapeRegExpFragment(part))
      .join("\\s+");
    const re = new RegExp(`(?:^|[^\\p{L}\\d])${pattern}(?:$|[^\\p{L}\\d])`, "iu");
    if (re.test(raw)) return category;
  }
  return null;
}

export function parseCatalogFilter(value: string | null | undefined): CatalogFilter {
  if (!value) return "all";
  const key = slugKey(value);
  if (
    key === "all-brands" ||
    key === "toutes-les-marques" ||
    key === "toutes-marques" ||
    key === "toutes-marque"
  ) {
    return CATALOG_FILTER_ALL_BRANDS;
  }
  if (key === "all" || key === "tout" || key === "collection" || key === "custom") return "all";
  return normalizeCatalogCategory(value) ?? "all";
}

export const CATALOG_FILTERS: readonly CatalogFilter[] = ["all", ...CATALOG_CATEGORIES];

/** Barre catalogue vitrine : Collections puis familles (sans « Toutes les marques » ni crop / jersey). */
export const CATALOG_BAR_TABS = ["all", ...CATALOG_VITRINE_CATEGORY_SLUGS] as const;

/** Onglet menu n°10 — ouvre le configurateur (pas un filtre produit). */
export const CATALOG_MENU_TAB_CUSTOM = "custom" as const;

export const CATALOG_MENU_TABS = [...CATALOG_FILTERS, CATALOG_MENU_TAB_CUSTOM] as const;

export type CatalogMenuTab = (typeof CATALOG_MENU_TABS)[number];

export function catalogMenuTabLabel(tab: string): string {
  if (tab === CATALOG_MENU_TAB_CUSTOM) return "Custom";
  return CATALOG_FILTER_LABEL[parseCatalogFilter(tab)];
}

export const CATALOG_FILTER_LABEL: Record<CatalogFilter, string> = {
  [CATALOG_FILTER_ALL_BRANDS]: "Toutes les marques",
  all: "Collections",
  hoodies: "Hoodies",
  "hoodie-zip": "Hoodzips",
  sweats: "Crewnecks",
  "t-shirts": "T-shirts",
  jersey: "Jerseys",
  pants: "Pants",
  "crop-top": "Crop tops",
  caps: "Accessoires",
};

/** Filtre vitrine : T-shirts inclut tees, crop tops et jerseys (donnée CRM inchangée). */
export function catalogProductMatchesFilter(
  productCategory: string,
  selected: Exclude<CatalogFilter, "all" | typeof CATALOG_FILTER_ALL_BRANDS>,
): boolean {
  const slug = normalizeCatalogCategory(productCategory);
  if (!slug) return false;
  if (selected === "t-shirts") {
    return isTeeFamilyCatalogSlug(slug);
  }
  return slug === selected;
}

export function filterByCategory<T extends { category: string }>(
  products: readonly T[],
  selected: CatalogFilter,
): T[] {
  if (selected === "all" || selected === CATALOG_FILTER_ALL_BRANDS) return [...products];
  return products.filter((product) =>
    catalogProductMatchesFilter(product.category, selected),
  );
}

/** `?category=` boutique : crop / jersey → onglet T-shirts (compat liens). */
export function parseStorefrontCatalogFilter(value: string | null | undefined): CatalogFilter {
  const parsed = parseCatalogFilter(value);
  if (parsed === CATALOG_CROP_TOP_SLUG || parsed === CATALOG_JERSEY_SLUG) return "t-shirts";
  return parsed;
}

export function isLegacyGroupedTeeCategoryQuery(value: string | null | undefined): boolean {
  if (!value) return false;
  const parsed = parseCatalogFilter(value);
  return parsed === CATALOG_CROP_TOP_SLUG || parsed === CATALOG_JERSEY_SLUG;
}

/** @deprecated alias */
export function isLegacyCropTopCategoryQuery(value: string | null | undefined): boolean {
  return isLegacyGroupedTeeCategoryQuery(value);
}

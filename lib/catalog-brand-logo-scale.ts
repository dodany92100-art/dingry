import type { Brand } from "@/lib/admin/types";
import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";

export function catalogBrandLogoScaleLabel(brand: Brand): string {
  if (brand === "ROCK THE STREET") return "Rock The Street";
  if (brand === "FYMA") return "FYMA";
  return "DINGRY";
}

/** Taille max d’un logo dans son carré (% largeur / hauteur). */
export const CATALOG_BRAND_LOGO_SCALE_MIN = 42;
export const CATALOG_BRAND_LOGO_SCALE_MAX = 96;
/** Rock The Street (X + mot-symbole) — curseur taille élargi côté catalogue. */
export const CATALOG_BRAND_LOGO_SCALE_MAX_RTS = 118;

export const CATALOG_BRAND_LOGO_SCALE_BOUNDS: Partial<Record<Brand, { min: number; max: number }>> = {
  "ROCK THE STREET": { min: CATALOG_BRAND_LOGO_SCALE_MIN, max: CATALOG_BRAND_LOGO_SCALE_MAX_RTS },
};

export const CATALOG_BRAND_LOGO_SCALE_BRANDS: readonly Brand[] = CATALOG_BRAND_LOGO_BAND.map((item) => item.brand);

export type CatalogBrandLogoScaleMap = Record<Brand, number>;

function defaultScaleForBrand(brand: Brand): number {
  const item = CATALOG_BRAND_LOGO_BAND.find((entry) => entry.brand === brand);
  if (!item) return 82;
  const match = item.logoClassName.match(/max-w-\[(\d+)%\]/);
  return match ? clampCatalogBrandLogoScale(Number(match[1])) : 82;
}

export const DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP: CatalogBrandLogoScaleMap = {
  DINGRY: defaultScaleForBrand("DINGRY"),
  "ROCK THE STREET": defaultScaleForBrand("ROCK THE STREET"),
  FYMA: defaultScaleForBrand("FYMA"),
};

/** @deprecated ancien format global — migration à la volée. */
export const DEFAULT_CATALOG_BRAND_LOGO_SCALE = 82;

export function clampCatalogBrandLogoScale(value: number, brand?: Brand): number {
  if (!Number.isFinite(value)) return DEFAULT_CATALOG_BRAND_LOGO_SCALE;
  const max = brand
    ? (CATALOG_BRAND_LOGO_SCALE_BOUNDS[brand]?.max ?? CATALOG_BRAND_LOGO_SCALE_MAX)
    : CATALOG_BRAND_LOGO_SCALE_MAX;
  const min = brand
    ? (CATALOG_BRAND_LOGO_SCALE_BOUNDS[brand]?.min ?? CATALOG_BRAND_LOGO_SCALE_MIN)
    : CATALOG_BRAND_LOGO_SCALE_MIN;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function isBrandKey(value: string): value is Brand {
  return (CATALOG_BRAND_LOGO_SCALE_BRANDS as readonly string[]).includes(value);
}

export function normalizeCatalogBrandLogoScaleMap(input: unknown): CatalogBrandLogoScaleMap {
  const base = { ...DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP };
  if (!input || typeof input !== "object") return base;

  const record = input as Record<string, unknown>;

  // Migration : `{ scalePercent: 96 }` → appliqué aux trois marques.
  if (typeof record.scalePercent === "number") {
    const legacy = clampCatalogBrandLogoScale(record.scalePercent);
    for (const brand of CATALOG_BRAND_LOGO_SCALE_BRANDS) {
      base[brand] = legacy;
    }
    return base;
  }

  for (const brand of CATALOG_BRAND_LOGO_SCALE_BRANDS) {
    const raw = record[brand];
    if (typeof raw === "number") base[brand] = clampCatalogBrandLogoScale(raw, brand);
  }

  return base;
}

/** @deprecated alias — utilise `normalizeCatalogBrandLogoScaleMap`. */
export const normalizeCatalogBrandLogoScale = normalizeCatalogBrandLogoScaleMap;

export type CatalogBrandLogoScale = CatalogBrandLogoScaleMap;

export const DEFAULT_CATALOG_BRAND_LOGO_SCALE_CONFIG = DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP;

export function catalogBrandLogoCardStyle(scalePercent: number): Record<string, string> {
  return { "--catalog-brand-logo-max": `${clampCatalogBrandLogoScale(scalePercent)}%` };
}
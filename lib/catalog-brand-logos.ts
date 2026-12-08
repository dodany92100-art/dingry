import type { Brand } from "@/lib/admin/types";
import type { EditorialBannerId } from "@/lib/editorial-sections";

export type CatalogBrandLogoBandItem = {
  brand: Brand;
  src: string;
  label: string;
  /** Ajustement optique dans le carré (présence visuelle homogène). */
  logoClassName: string;
  /** PNG alpha — pas de mix-blend sur fond noir. */
  cutout?: boolean;
};

/** Visuels validés client — bande sélecteur marques vitrine. */
export const CATALOG_BRAND_BAND_LOGO_ASSETS = {
  dingry: "/dingry/brand/catalog-band/dingry-paris.jpg",
  rockTheStreet: "/dingry/brand/catalog-band/rock-the-street-cutout.png",
  fyma: "/dingry/brand/catalog-band/fyma-mon-amour-paris-cutout.png",
} as const;

/** Logos bande vitrine (sous barre catégories) — proportions distinctes, `object-contain`. */
export const CATALOG_BRAND_LOGO_BAND: readonly CatalogBrandLogoBandItem[] = [
  {
    brand: "DINGRY",
    src: CATALOG_BRAND_BAND_LOGO_ASSETS.dingry,
    label: "DINGRY Paris",
    logoClassName: "max-h-[54%] max-w-[88%]",
  },
  {
    brand: "ROCK THE STREET",
    src: CATALOG_BRAND_BAND_LOGO_ASSETS.rockTheStreet,
    label: "Rock The Street",
    logoClassName: "max-h-[64%] max-w-[76%]",
    cutout: true,
  },
  {
    brand: "FYMA",
    src: CATALOG_BRAND_BAND_LOGO_ASSETS.fyma,
    label: "FYMA · Fuck You Mon Amour Paris",
    logoClassName: "max-h-[58%] max-w-[90%]",
    cutout: true,
  },
];

export type EditorialHeritageHeadLogo = {
  src: string;
  label: string;
  /** Tailwind — hauteur / largeur optiques en tête de bandeau. */
  headClassName: string;
};

/** Wordmarks en-tête bandeaux éditoriaux vitrine (`#editorial-banners`). */
export const EDITORIAL_HERITAGE_HEAD_LOGOS: Record<EditorialBannerId, EditorialHeritageHeadLogo> = {
  dingry: {
    src: CATALOG_BRAND_BAND_LOGO_ASSETS.dingry,
    label: "DINGRY Paris",
    headClassName: "h-[1.35rem] w-auto max-w-[9.5rem] sm:h-[1.5rem]",
  },
  rockTheStreet: {
    src: CATALOG_BRAND_BAND_LOGO_ASSETS.rockTheStreet,
    label: "Rock The Street",
    headClassName: "h-[2.05rem] w-auto max-w-[13.5rem] sm:h-[2.3rem]",
  },
  fyma: {
    src: CATALOG_BRAND_BAND_LOGO_ASSETS.fyma,
    label: "Fuck You Mon Amour Paris",
    headClassName: "h-[1.35rem] w-auto max-w-[13.5rem] sm:h-[1.5rem]",
  },
};
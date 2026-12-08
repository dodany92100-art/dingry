import { DINGRY_TEASING_HERO_SRC } from "@/lib/dingry-brand";
import { EDITORIAL_BANNER_ASSETS } from "@/lib/editorial-sections";
import type { ShopHeroFramingMap, ShopHeroSlideFraming } from "@/lib/shop-hero-framing";
export type ShopHeroSlide = {
  id: string;
  src: string;
  alt: string;
  imageClassName: string;
  /** Photo plein écran sous un symbole / logo (slide 2 marque). */
  ambientSrc?: string;
  /** Symbole X plein écran sur fond noir profond (pas de photo). */
  symbolHero?: boolean;
  defaultFraming: ShopHeroSlideFraming;
};

/** Symbole X ROCK THE STREET — hero plein écran. */
export const SHOP_HERO_ROCK_THE_STREET_SYMBOL_SRC =
  "/dingry/editorial/rock-the-street-symbol-cutout.png";

/** Vrai symbole X (contain). Toute autre URL CRM sur `lookbook-hero` = photo plein écran. */
export function isShopHeroSymbolAssetSrc(src: string): boolean {
  const normalized = src.trim().toLowerCase();
  if (!normalized) return false;
  return normalized.includes("symbol-cutout");
}

export const DEFAULT_SHOP_HERO_FRAMING_DEFAULTS: ShopHeroFramingMap = {
  collection: { focalX: 50, focalY: 46, scale: 1 },
  "lookbook-hero": { focalX: 50, focalY: 48, scale: 1.1 },
  "atelier-marseille": { focalX: 50, focalY: 40, scale: 1 },
  "dingry-attitude": { focalX: 50, focalY: 42, scale: 1 },
};

/** Bandeau d’accueil · même ratio plein écran que le hero historique. */
export const SHOP_HERO_SLIDES: readonly ShopHeroSlide[] = [
  {
    id: "collection",
    src: DINGRY_TEASING_HERO_SRC,
    alt: "DINGRY — collection",
    imageClassName: "object-cover md:object-cover",
    defaultFraming: DEFAULT_SHOP_HERO_FRAMING_DEFAULTS.collection!,
  },
  {
    id: "lookbook-hero",
    src: SHOP_HERO_ROCK_THE_STREET_SYMBOL_SRC,
    alt: "ROCK THE STREET — symbole X",
    imageClassName: "",
    symbolHero: true,
    defaultFraming: DEFAULT_SHOP_HERO_FRAMING_DEFAULTS["lookbook-hero"]!,
  },
  {
    id: "atelier-marseille",
    src: EDITORIAL_BANNER_ASSETS.fyma,
    alt: "Hero FYMA",
    imageClassName: "object-cover md:object-cover",
    defaultFraming: DEFAULT_SHOP_HERO_FRAMING_DEFAULTS["atelier-marseille"]!,
  },
  {
    id: "dingry-attitude",
    src: EDITORIAL_BANNER_ASSETS.dingry,
    alt: "DINGRY — luxe et attitude",
    imageClassName: "object-cover md:object-cover",
    defaultFraming: DEFAULT_SHOP_HERO_FRAMING_DEFAULTS["dingry-attitude"]!,
  },
] as const;
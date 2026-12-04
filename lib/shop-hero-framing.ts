import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";

/** Aperçu admin : même cadre portrait que le hero vitrine (100dvh mobile). */
export const SHOP_HERO_ADMIN_PREVIEW_CLASS =
  "relative w-full overflow-hidden aspect-[9/16] max-h-[min(56vh,26rem)] sm:aspect-[3/4] sm:max-h-[28rem]";

export const SHOP_HERO_SCALE_MIN = 1;
export const SHOP_HERO_SCALE_MAX = 2.25;
/** Permet de « descendre » / monter le cadre au-delà du centre (object-position %). */
export const SHOP_HERO_FOCAL_AXIS_MIN = -12;
export const SHOP_HERO_FOCAL_AXIS_MAX = 112;

export function clampShopHeroFocalAxis(value: number, fallback = 50): number {
  if (!Number.isFinite(value)) return fallback;
  const rounded = Math.round(value);
  return Math.min(SHOP_HERO_FOCAL_AXIS_MAX, Math.max(SHOP_HERO_FOCAL_AXIS_MIN, rounded));
}

export function shopHeroObjectPosition(focalX: number, focalY: number): string {
  return `${clampShopHeroFocalAxis(focalX)}% ${clampShopHeroFocalAxis(focalY)}%`;
}

export const SHOP_HERO_FOCAL_AXIS_STEP = 1;
export const SHOP_HERO_SCALE_SLIDER_STEP = 1;
export const SHOP_HERO_FRAMING_CENTER = 50;
export const SHOP_HERO_FRAMING_SNAP_TOLERANCE = 8;
export const SHOP_HERO_FRAMING_SCALE_SNAP_TOLERANCE = 0.08;

export function snapShopHeroFramingAxis(value: number): number {
  return clampShopHeroFocalAxis(
    snapAdminTuneAxis(value, SHOP_HERO_FRAMING_CENTER, SHOP_HERO_FRAMING_SNAP_TOLERANCE),
  );
}

export function snapShopHeroFramingScale(value: number): number {
  return clampShopHeroScale(
    snapAdminTuneAxis(value, 1, SHOP_HERO_FRAMING_SCALE_SNAP_TOLERANCE),
  );
}

/** Applique aimant centre (50 %) et zoom 100 % sur un brouillon hero. */
export function snapShopHeroFramingViewport(
  framing: ShopHeroFramingViewport,
): ShopHeroFramingViewport {
  return {
    focalX: snapShopHeroFramingAxis(framing.focalX),
    focalY: snapShopHeroFramingAxis(framing.focalY),
    scale: snapShopHeroFramingScale(framing.scale),
  };
}

/** Curseur −12…112 → décalage visuel (50 % = neutre). Même loi pour photo et symbole. */
export function shopHeroFocalAxisToOffsetPercent(axis: number): number {
  return (clampShopHeroFocalAxis(axis) - 50) * 0.72;
}

export function shopHeroFocalFromPointerPosition(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">,
): Pick<ShopHeroFramingViewport, "focalX" | "focalY"> {
  const x = ((clientX - rect.left) / rect.width) * 100;
  const y = ((clientY - rect.top) / rect.height) * 100;
  return {
    focalX: clampShopHeroFocalAxis(x),
    focalY: clampShopHeroFocalAxis(y),
  };
}

export type ShopHeroFramingViewport = {
  focalX: number;
  focalY: number;
  scale: number;
};

export type ShopHeroSlideFraming = ShopHeroFramingViewport & {
  /** Cadrage portrait ≤767px ; si absent, dérivé du desktop + défaut slide. */
  mobile?: ShopHeroFramingViewport;
};

export function normalizeShopHeroFramingViewport(
  input: Partial<ShopHeroFramingViewport> | undefined,
  fallback: ShopHeroFramingViewport,
): ShopHeroFramingViewport {
  if (!input) return fallback;
  return {
    focalX: clampShopHeroFocalAxis(
      typeof input.focalX === "number" ? input.focalX : fallback.focalX,
      fallback.focalX,
    ),
    focalY: clampShopHeroFocalAxis(
      typeof input.focalY === "number" ? input.focalY : fallback.focalY,
      fallback.focalY,
    ),
    scale: clampShopHeroScale(typeof input.scale === "number" ? input.scale : fallback.scale),
  };
}

/** Desktop extrême → portrait : tirer vers le défaut slide, plancher vertical. */
export function adaptShopHeroFramingForCompact(
  desktop: ShopHeroFramingViewport,
  slideDefault: ShopHeroFramingViewport,
): ShopHeroFramingViewport {
  const blend = 0.5;
  const focalX = clampShopHeroFocalAxis(
    Math.round(desktop.focalX * (1 - blend) + slideDefault.focalX * blend),
  );
  const blendedY = Math.round(desktop.focalY * (1 - blend) + slideDefault.focalY * blend);
  const focalY = clampShopHeroFocalAxis(Math.max(blendedY, 24));
  const scale = clampShopHeroScale(1 + (desktop.scale - 1) * 0.5);
  return { focalX, focalY, scale };
}

export type ShopHeroFramingMap = Record<string, ShopHeroSlideFraming>;

export function clampShopHeroScale(value: number): number {
  if (!Number.isFinite(value)) return 1;
  const rounded = Math.round(value * 100) / 100;
  return Math.min(SHOP_HERO_SCALE_MAX, Math.max(SHOP_HERO_SCALE_MIN, rounded));
}

export function normalizeShopHeroSlideFraming(
  input: Partial<ShopHeroSlideFraming> | undefined,
  fallback: ShopHeroSlideFraming,
): ShopHeroSlideFraming {
  if (!input) return fallback;
  const desktop = normalizeShopHeroFramingViewport(input, fallback);
  const mobile = input.mobile
    ? normalizeShopHeroFramingViewport(input.mobile, fallback.mobile ?? fallback)
    : fallback.mobile;
  return mobile ? { ...desktop, mobile } : desktop;
}

export function normalizeShopHeroFramingMap(
  input: unknown,
  defaults: ShopHeroFramingMap,
): ShopHeroFramingMap {
  if (!input || typeof input !== "object") return { ...defaults };
  const record = input as Record<string, Partial<ShopHeroSlideFraming>>;
  const out: ShopHeroFramingMap = { ...defaults };
  for (const key of Object.keys(record)) {
    const base = defaults[key] ?? defaults["lookbook-hero"] ?? { focalX: 50, focalY: 40, scale: 1 };
    out[key] = normalizeShopHeroSlideFraming(record[key], base);
  }
  return out;
}

export function resolveShopHeroFramingForViewport(
  slideId: string,
  defaults: ShopHeroSlideFraming,
  map: ShopHeroFramingMap,
  compact: boolean,
): ShopHeroFramingViewport {
  const resolved = resolveShopHeroFraming(slideId, defaults, map);
  if (!compact) {
    return {
      focalX: resolved.focalX,
      focalY: resolved.focalY,
      scale: resolved.scale,
    };
  }
  if (resolved.mobile) {
    return normalizeShopHeroFramingViewport(resolved.mobile, defaults.mobile ?? defaults);
  }
  return adaptShopHeroFramingForCompact(resolved, defaults);
}

export function shopHeroFramingStyle(framing: ShopHeroFramingViewport): {
  objectPosition: string;
  transform?: string;
  transformOrigin: string;
} {
  const objectPosition = shopHeroObjectPosition(framing.focalX, framing.focalY);
  const transformOrigin = `${clampShopHeroFocalAxis(framing.focalX)}% ${clampShopHeroFocalAxis(framing.focalY)}%`;
  const transform = framing.scale > 1.001 ? `scale(${framing.scale})` : undefined;
  return { objectPosition, transform, transformOrigin };
}

/** Slide symbole / logo (object-fit contain) — même trajectoire que les curseurs. */
export function shopHeroSymbolFramingStyle(framing: ShopHeroFramingViewport): {
  transform: string;
} {
  const tx = shopHeroFocalAxisToOffsetPercent(framing.focalX);
  const ty = shopHeroFocalAxisToOffsetPercent(framing.focalY);
  const scale = clampShopHeroScale(framing.scale);
  return {
    transform: `translate3d(${tx}%, ${ty}%, 0) scale(${scale})`,
  };
}

/** Résolution lookbook dynamique `lookbook-123` → clé sauvée ou défaut `lookbook-hero`. */
export function resolveShopHeroFraming(
  slideId: string,
  defaults: ShopHeroSlideFraming,
  map: ShopHeroFramingMap,
): ShopHeroSlideFraming {
  if (map[slideId]) return normalizeShopHeroSlideFraming(map[slideId], defaults);
  if (slideId.startsWith("lookbook-")) {
    const fallback =
      map["lookbook-hero"] ?? map.lookbook ?? defaults;
    return normalizeShopHeroSlideFraming(undefined, fallback);
  }
  return defaults;
}
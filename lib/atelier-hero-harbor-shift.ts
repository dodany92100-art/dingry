/** Décalage logo / CTA hero atelier (harbor), en pixels. 0 = position CSS d’origine. */
export type AtelierHeroHarborShiftKey =
  | "logoX"
  | "logoY"
  | "logoScale"
  | "ctaX"
  | "ctaY"
  | "ctaScale";

export type AtelierHeroHarborShiftBounds = { min: number; max: number };

/** Bornes par axe (curseur = px réels à l’écran, scale 1). */
export const ATELIER_HERO_HARBOR_SHIFT_BOUNDS: Record<
  AtelierHeroHarborShiftKey,
  AtelierHeroHarborShiftBounds
> = {
  logoX: { min: -48, max: 120 },
  logoY: { min: -120, max: 110 },
  logoScale: { min: 72, max: 168 },
  ctaX: { min: -32, max: 96 },
  /** +Y = descend (translate). */
  ctaY: { min: -90, max: 160 },
  ctaScale: { min: 72, max: 168 },
};

export const ATELIER_HERO_HARBOR_SHIFT_ORDER: AtelierHeroHarborShiftKey[] = [
  "logoX",
  "logoY",
  "logoScale",
  "ctaX",
  "ctaY",
  "ctaScale",
];

/** Pas des curseurs admin (précision tactile). */
export const ATELIER_HERO_HARBOR_SHIFT_STEP = 2;

export type AtelierHeroHarborShift = {
  logoX: number;
  logoY: number;
  logoScale: number;
  ctaX: number;
  ctaY: number;
  ctaScale: number;
};

export const DEFAULT_ATELIER_HERO_HARBOR_SHIFT: AtelierHeroHarborShift = {
  logoX: 0,
  logoY: 0,
  logoScale: 100,
  ctaX: 0,
  ctaY: 0,
  ctaScale: 100,
};

export function isAtelierHeroHarborScaleKey(key: AtelierHeroHarborShiftKey): boolean {
  return key === "logoScale" || key === "ctaScale";
}

export function clampAtelierHeroHarborShift(
  key: AtelierHeroHarborShiftKey,
  value: number,
): number {
  if (!Number.isFinite(value)) return isAtelierHeroHarborScaleKey(key) ? 100 : 0;
  const { min, max } = ATELIER_HERO_HARBOR_SHIFT_BOUNDS[key];
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function normalizeAtelierHeroHarborShift(
  input: Partial<Record<keyof AtelierHeroHarborShift, unknown>>,
): AtelierHeroHarborShift {
  const read = (key: AtelierHeroHarborShiftKey) =>
    typeof input[key] === "number" ? clampAtelierHeroHarborShift(key, input[key]) : undefined;

  return {
    logoX: read("logoX") ?? 0,
    logoY: read("logoY") ?? 0,
    logoScale: read("logoScale") ?? 100,
    ctaX: read("ctaX") ?? 0,
    ctaY: read("ctaY") ?? 0,
    ctaScale: read("ctaScale") ?? 100,
  };
}

export function atelierHeroHarborShiftStyle(shift: AtelierHeroHarborShift): Record<string, string> {
  return {
    "--atelier-hero-logo-x": String(shift.logoX),
    "--atelier-hero-logo-y": String(shift.logoY),
    "--atelier-hero-logo-scale": String(shift.logoScale),
    "--atelier-hero-cta-x": String(shift.ctaX),
    "--atelier-hero-cta-y": String(shift.ctaY),
    "--atelier-hero-cta-scale": String(shift.ctaScale),
  };
}
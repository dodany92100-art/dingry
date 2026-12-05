/** Décalage des blocs d’en-tête lookbook (px). */
export const LOOKBOOK_HEADER_SHIFT_MIN = -480;
export const LOOKBOOK_HEADER_SHIFT_MAX = 480;
export const LOOKBOOK_HEADER_SHIFT_Y_MIN = -120;
export const LOOKBOOK_HEADER_SHIFT_Y_MAX = 120;

export const LOOKBOOK_HEADER_SHIFT_SLIDER_MIN = LOOKBOOK_HEADER_SHIFT_MIN;
export const LOOKBOOK_HEADER_SHIFT_SLIDER_MAX = LOOKBOOK_HEADER_SHIFT_MAX;
export const LOOKBOOK_HEADER_SHIFT_SLIDER_STEP = 1;
export const LOOKBOOK_HEADER_SHIFT_Y_STEP = 1;

export const LOOKBOOK_HEADER_TARGET_IDS = ["eyebrow", "logo", "subtitle"] as const;

export type LookbookHeaderTargetId = (typeof LOOKBOOK_HEADER_TARGET_IDS)[number];

export type LookbookHeaderShift = {
  eyebrow: number;
  logo: number;
  subtitle: number;
  eyebrowY: number;
  logoY: number;
  subtitleY: number;
};

export const DEFAULT_LOOKBOOK_HEADER_SHIFT: LookbookHeaderShift = {
  eyebrow: 0,
  logo: 0,
  subtitle: 0,
  eyebrowY: 0,
  logoY: 0,
  subtitleY: 0,
};

export function lookbookHeaderShiftYKey(id: LookbookHeaderTargetId): keyof LookbookHeaderShift {
  const map: Record<LookbookHeaderTargetId, keyof LookbookHeaderShift> = {
    eyebrow: "eyebrowY",
    logo: "logoY",
    subtitle: "subtitleY",
  };
  return map[id];
}

export function clampLookbookHeaderShift(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(LOOKBOOK_HEADER_SHIFT_MAX, Math.max(LOOKBOOK_HEADER_SHIFT_MIN, Math.round(value)));
}

export function clampLookbookHeaderShiftY(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(LOOKBOOK_HEADER_SHIFT_Y_MAX, Math.max(LOOKBOOK_HEADER_SHIFT_Y_MIN, Math.round(value)));
}

export function lookbookHeaderShiftsEqual(a: LookbookHeaderShift, b: LookbookHeaderShift): boolean {
  for (const id of LOOKBOOK_HEADER_TARGET_IDS) {
    if (a[id] !== b[id]) return false;
    if (a[lookbookHeaderShiftYKey(id)] !== b[lookbookHeaderShiftYKey(id)]) return false;
  }
  return true;
}

/** Vitrine : X enregistré · Y uniquement en prévisualisation admin. */
export function lookbookHeaderShiftForVitrine(
  shift: LookbookHeaderShift,
  options: { previewTuning: boolean },
): LookbookHeaderShift {
  if (options.previewTuning) return shift;
  return {
    eyebrow: clampLookbookHeaderShift(shift.eyebrow),
    logo: clampLookbookHeaderShift(shift.logo),
    subtitle: clampLookbookHeaderShift(shift.subtitle),
    eyebrowY: 0,
    logoY: 0,
    subtitleY: 0,
  };
}

export function normalizeLookbookHeaderShift(
  input: Partial<Record<keyof LookbookHeaderShift, unknown>> | null | undefined,
): LookbookHeaderShift {
  if (!input || typeof input !== "object") {
    return { ...DEFAULT_LOOKBOOK_HEADER_SHIFT };
  }
  const readX = (key: LookbookHeaderTargetId) =>
    typeof input[key] === "number" ? clampLookbookHeaderShift(input[key]) : 0;
  const readY = (key: LookbookHeaderTargetId) => {
    const yKey = lookbookHeaderShiftYKey(key);
    return typeof input[yKey] === "number" ? clampLookbookHeaderShiftY(input[yKey]) : 0;
  };
  return {
    eyebrow: readX("eyebrow"),
    logo: readX("logo"),
    subtitle: readX("subtitle"),
    eyebrowY: readY("eyebrow"),
    logoY: readY("logo"),
    subtitleY: readY("subtitle"),
  };
}
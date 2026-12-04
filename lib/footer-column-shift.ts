/** Décalage horizontal desktop des colonnes du footer, en pixels. 0 = position d’origine. */
export const FOOTER_COLUMN_SHIFT_MIN = -1400;
export const FOOTER_COLUMN_SHIFT_MAX = 240;

/** Décalage vertical (toutes largeurs), en pixels. */
export const FOOTER_COLUMN_SHIFT_Y_MIN = -360;
export const FOOTER_COLUMN_SHIFT_Y_MAX = 360;

/** Bornes curseurs admin (horizontal) — plage utile, clamp serveur inchangé. */
export const FOOTER_COLUMN_SHIFT_SLIDER_MIN = -400;
export const FOOTER_COLUMN_SHIFT_SLIDER_MAX = 400;
export const FOOTER_COLUMN_SHIFT_SLIDER_STEP = 2;
export const FOOTER_COLUMN_SHIFT_Y_STEP = 2;

export const FOOTER_COLUMN_IDS = ["marque", "boutique", "legal", "logo", "instagram"] as const;

export type FooterColumnId = (typeof FOOTER_COLUMN_IDS)[number];

export type FooterColumnShift = {
  marque: number;
  boutique: number;
  legal: number;
  logo: number;
  instagram: number;
  marqueY: number;
  boutiqueY: number;
  legalY: number;
  logoY: number;
  instagramY: number;
};

export const DEFAULT_FOOTER_COLUMN_SHIFT: FooterColumnShift = {
  marque: 0,
  boutique: 0,
  legal: 0,
  logo: 0,
  instagram: 0,
  marqueY: 0,
  boutiqueY: 0,
  legalY: 0,
  logoY: 0,
  instagramY: 0,
};

export function footerColumnShiftYKey(id: FooterColumnId): keyof FooterColumnShift {
  const map: Record<FooterColumnId, keyof FooterColumnShift> = {
    marque: "marqueY",
    boutique: "boutiqueY",
    legal: "legalY",
    logo: "logoY",
    instagram: "instagramY",
  };
  return map[id];
}

export function clampFooterColumnShift(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(FOOTER_COLUMN_SHIFT_MAX, Math.max(FOOTER_COLUMN_SHIFT_MIN, Math.round(value)));
}

export function clampFooterColumnShiftY(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(FOOTER_COLUMN_SHIFT_Y_MAX, Math.max(FOOTER_COLUMN_SHIFT_Y_MIN, Math.round(value)));
}

export function normalizeFooterColumnShift(
  input: Partial<Record<keyof FooterColumnShift, unknown>>,
): FooterColumnShift {
  const readX = (key: FooterColumnId) =>
    typeof input[key] === "number" ? clampFooterColumnShift(input[key]) : 0;
  const readY = (key: FooterColumnId) => {
    const yKey = footerColumnShiftYKey(key);
    return typeof input[yKey] === "number" ? clampFooterColumnShiftY(input[yKey]) : 0;
  };
  return {
    marque: readX("marque"),
    boutique: readX("boutique"),
    legal: readX("legal"),
    logo: readX("logo"),
    instagram: readX("instagram"),
    marqueY: readY("marque"),
    boutiqueY: readY("boutique"),
    legalY: readY("legal"),
    logoY: readY("logo"),
    instagramY: readY("instagram"),
  };
}
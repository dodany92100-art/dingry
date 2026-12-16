/** Décalage horizontal desktop des colonnes du footer, en pixels. 0 = position d’origine. */
export const FOOTER_COLUMN_SHIFT_MIN = -480;
export const FOOTER_COLUMN_SHIFT_MAX = 480;

/** Décalage vertical (desktop), en pixels — plage courte pour éviter colonnes hors footer. */
export const FOOTER_COLUMN_SHIFT_Y_MIN = -80;
export const FOOTER_COLUMN_SHIFT_Y_MAX = 80;

/** Curseurs admin alignés sur le clamp serveur (fin du rail = fin de course réelle). */
export const FOOTER_COLUMN_SHIFT_SLIDER_MIN = FOOTER_COLUMN_SHIFT_MIN;
export const FOOTER_COLUMN_SHIFT_SLIDER_MAX = FOOTER_COLUMN_SHIFT_MAX;
export const FOOTER_COLUMN_SHIFT_SLIDER_STEP = 1;
export const FOOTER_COLUMN_SHIFT_Y_STEP = 1;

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

/** CRM calé sur marque · boutique · légal — vitrine boutique · marque · légal (permutation involutive). */
export function footerColumnShiftFromStoredNavOrder(shift: FooterColumnShift): FooterColumnShift {
  return {
    ...shift,
    marque: shift.boutique,
    boutique: shift.marque,
    marqueY: shift.boutiqueY,
    boutiqueY: shift.marqueY,
  };
}

export function footerColumnShiftToStoredNavOrder(shift: FooterColumnShift): FooterColumnShift {
  return footerColumnShiftFromStoredNavOrder(shift);
}

export function footerColumnShiftsEqual(a: FooterColumnShift, b: FooterColumnShift): boolean {
  for (const id of FOOTER_COLUMN_IDS) {
    if (a[id] !== b[id]) return false;
    if (a[footerColumnShiftYKey(id)] !== b[footerColumnShiftYKey(id)]) return false;
  }
  return true;
}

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

/** Vitrine : X enregistré tel quel · Y uniquement en prévisualisation admin (évite colonnes hors écran). */
export function footerColumnShiftForVitrine(
  shift: FooterColumnShift,
  options: { previewTuning: boolean },
): FooterColumnShift {
  if (options.previewTuning) return shift;
  return {
    marque: clampFooterColumnShift(shift.marque),
    boutique: clampFooterColumnShift(shift.boutique),
    legal: clampFooterColumnShift(shift.legal),
    logo: clampFooterColumnShift(shift.logo),
    instagram: clampFooterColumnShift(shift.instagram),
    marqueY: 0,
    boutiqueY: 0,
    legalY: 0,
    logoY: 0,
    instagramY: 0,
  };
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
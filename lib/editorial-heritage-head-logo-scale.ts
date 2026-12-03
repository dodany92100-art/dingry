import type { EditorialBannerId } from "@/lib/editorial-sections";
import type { CSSProperties } from "react";

export const EDITORIAL_HEAD_LOGO_SCALE_MIN = 65;
export const EDITORIAL_HEAD_LOGO_SCALE_MAX = 200;

export const EDITORIAL_HEAD_LOGO_SCALE_MAX_BY_ID: Partial<
  Record<EditorialBannerId, number>
> = {
  rockTheStreet: 240,
};

export const EDITORIAL_HEAD_LOGO_BANNER_IDS: readonly EditorialBannerId[] = [
  "dingry",
  "rockTheStreet",
  "fyma",
] as const;

/** Tailles de référence (100 %) — alignées sur `EDITORIAL_HERITAGE_HEAD_LOGOS`. */
export const EDITORIAL_HEAD_LOGO_SIZE_DEFAULT: Record<
  EditorialBannerId,
  { heightRem: number; heightSmRem: number; maxWidthRem: number }
> = {
  dingry: { heightRem: 1.35, heightSmRem: 1.5, maxWidthRem: 9.5 },
  rockTheStreet: { heightRem: 2.05, heightSmRem: 2.3, maxWidthRem: 13.5 },
  fyma: { heightRem: 3.55, heightSmRem: 4.35, maxWidthRem: 16.5 },
};

export type EditorialHeadLogoScaleMap = Record<EditorialBannerId, number>;

export const DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP: EditorialHeadLogoScaleMap = {
  dingry: 100,
  rockTheStreet: 100,
  fyma: 100,
};

export function editorialHeadLogoScaleLabel(id: EditorialBannerId): string {
  if (id === "rockTheStreet") return "Rock The Street";
  if (id === "fyma") return "FYMA";
  return "DINGRY";
}

export function editorialHeadLogoScaleMax(id: EditorialBannerId): number {
  return EDITORIAL_HEAD_LOGO_SCALE_MAX_BY_ID[id] ?? EDITORIAL_HEAD_LOGO_SCALE_MAX;
}

export function clampEditorialHeadLogoScale(value: number, id?: EditorialBannerId): number {
  if (!Number.isFinite(value)) return 100;
  const max = id ? editorialHeadLogoScaleMax(id) : EDITORIAL_HEAD_LOGO_SCALE_MAX;
  return Math.min(max, Math.max(EDITORIAL_HEAD_LOGO_SCALE_MIN, Math.round(value)));
}

export function normalizeEditorialHeadLogoScaleMap(input: unknown): EditorialHeadLogoScaleMap {
  const base = { ...DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP };
  if (!input || typeof input !== "object") return base;
  const record = input as Record<string, unknown>;
  for (const id of EDITORIAL_HEAD_LOGO_BANNER_IDS) {
    const raw = record[id];
    if (typeof raw === "number") base[id] = clampEditorialHeadLogoScale(raw, id);
  }
  return base;
}

export function editorialHeadLogoCssVars(
  id: EditorialBannerId,
  scalePercent: number,
): CSSProperties {
  const base = EDITORIAL_HEAD_LOGO_SIZE_DEFAULT[id];
  const factor = clampEditorialHeadLogoScale(scalePercent, id) / 100;
  const heightRem = base.heightRem * factor;
  const heightSmRem = base.heightSmRem * factor;
  const maxWidthRem = base.maxWidthRem * factor;
  return {
    "--e-head-h": String(heightRem),
    "--e-head-max-w": String(maxWidthRem),
    "--e-head-h-sm": String(heightSmRem),
  } as CSSProperties;
}
import type { CSSProperties } from "react";

export const FYMA_MEDIA_SCALE_MIN = 85;
export const FYMA_MEDIA_SCALE_MAX = 160;
export const DEFAULT_FYMA_MEDIA_SCALE_PERCENT = 100;

/** Gabarit vitrine à 100 % — voir `.fymaStageMedia` dans brand-heritage-banners.module.css. */
const FYMA_MEDIA_BASE = {
  widthMinRem: 16,
  widthVw: 38,
  widthMaxRem: 30,
  heightMinRem: 14,
  heightVw: 30,
  heightMaxRem: 24,
} as const;

export function clampFymaMediaScalePercent(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FYMA_MEDIA_SCALE_PERCENT;
  return Math.min(
    FYMA_MEDIA_SCALE_MAX,
    Math.max(FYMA_MEDIA_SCALE_MIN, Math.round(value)),
  );
}

export function normalizeFymaMediaScalePercent(input: unknown): number {
  if (typeof input === "number") return clampFymaMediaScalePercent(input);
  if (input && typeof input === "object" && "fymaMediaScalePercent" in input) {
    const raw = (input as { fymaMediaScalePercent: unknown }).fymaMediaScalePercent;
    if (typeof raw === "number") return clampFymaMediaScalePercent(raw);
  }
  return DEFAULT_FYMA_MEDIA_SCALE_PERCENT;
}

export function fymaStageMediaStyle(scalePercent: number): CSSProperties {
  const factor = clampFymaMediaScalePercent(scalePercent) / 100;
  const b = FYMA_MEDIA_BASE;
  return {
    width: `min(100%, clamp(${b.widthMinRem * factor}rem, ${b.widthVw * factor}vw, ${b.widthMaxRem * factor}rem))`,
    maxHeight: `clamp(${b.heightMinRem * factor}rem, ${b.heightVw * factor}vw, ${b.heightMaxRem * factor}rem)`,
  };
}
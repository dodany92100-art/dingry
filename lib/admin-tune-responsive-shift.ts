import type { CSSProperties } from "react";

/** Largeur de référence vitrine pour les px stockés (session admin desktop). */
export const DINGRY_ADMIN_TUNE_SHIFT_REF_VIEWPORT_PX = 1440;

export const DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS = "dingry-admin-tune-shift-target";

export function adminTuneShiftCssVars(
  x: number,
  y: number,
  scalePct: number,
): CSSProperties | undefined {
  if (x === 0 && y === 0 && scalePct === 100) return undefined;
  return {
    "--dingry-tune-x": String(x),
    "--dingry-tune-y": String(y),
    "--dingry-tune-scale": String(scalePct / 100),
  } as CSSProperties;
}
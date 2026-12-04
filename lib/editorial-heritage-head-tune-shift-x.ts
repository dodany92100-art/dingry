import type { CSSProperties } from "react";
import type { EditorialBannerId } from "@/lib/editorial-sections";

export const EDITORIAL_HEAD_TUNE_SHIFT_X_MIN = -160;
export const EDITORIAL_HEAD_TUNE_SHIFT_X_MAX = 160;
export const EDITORIAL_HEAD_TUNE_SHIFT_X_STEP = 2;

export const EDITORIAL_HEAD_TUNE_SHIFT_Y_MIN = EDITORIAL_HEAD_TUNE_SHIFT_X_MIN;
export const EDITORIAL_HEAD_TUNE_SHIFT_Y_MAX = EDITORIAL_HEAD_TUNE_SHIFT_X_MAX;
export const EDITORIAL_HEAD_TUNE_SHIFT_Y_STEP = EDITORIAL_HEAD_TUNE_SHIFT_X_STEP;

export type EditorialHeadTuneShiftTarget =
  | "headLogo"
  | "fymaPhoto"
  | "fymaCopyWidth"
  | "previewCopy";

export type EditorialHeadTuneShiftXMap = Record<string, number>;

export const DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP: EditorialHeadTuneShiftXMap = {};

export function editorialHeadTuneShiftKey(
  bannerId: EditorialBannerId,
  target: EditorialHeadTuneShiftTarget,
): string {
  return `${bannerId}:${target}`;
}

export function editorialHeadTuneShiftYKey(
  bannerId: EditorialBannerId,
  target: EditorialHeadTuneShiftTarget,
): string {
  return `${bannerId}:${target}:y`;
}

export function clampEditorialHeadTuneShiftX(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(
    EDITORIAL_HEAD_TUNE_SHIFT_X_MAX,
    Math.max(EDITORIAL_HEAD_TUNE_SHIFT_X_MIN, Math.round(value)),
  );
}

export function clampEditorialHeadTuneShiftY(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(
    EDITORIAL_HEAD_TUNE_SHIFT_Y_MAX,
    Math.max(EDITORIAL_HEAD_TUNE_SHIFT_Y_MIN, Math.round(value)),
  );
}

export function normalizeEditorialHeadTuneShiftXMap(input: unknown): EditorialHeadTuneShiftXMap {
  if (!input || typeof input !== "object") return { ...DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP };
  const record = input as Record<string, unknown>;
  const next: EditorialHeadTuneShiftXMap = {};
  for (const [key, raw] of Object.entries(record)) {
    if (typeof raw !== "number") continue;
    next[key] = key.endsWith(":y")
      ? clampEditorialHeadTuneShiftY(raw)
      : clampEditorialHeadTuneShiftX(raw);
  }
  return next;
}

export function readEditorialHeadTuneShiftX(
  map: EditorialHeadTuneShiftXMap,
  bannerId: EditorialBannerId,
  target: EditorialHeadTuneShiftTarget,
): number {
  return map[editorialHeadTuneShiftKey(bannerId, target)] ?? 0;
}

export function readEditorialHeadTuneShiftY(
  map: EditorialHeadTuneShiftXMap,
  bannerId: EditorialBannerId,
  target: EditorialHeadTuneShiftTarget,
): number {
  return map[editorialHeadTuneShiftYKey(bannerId, target)] ?? 0;
}

export function editorialHeadTuneShiftStyle(
  shiftX: number,
  shiftY = 0,
  baseTransform?: string,
): CSSProperties {
  const x = clampEditorialHeadTuneShiftX(shiftX);
  const y = clampEditorialHeadTuneShiftY(shiftY);
  if (!x && !y && !baseTransform) return {};
  const parts = [
    baseTransform,
    x || y ? `translate(${x}px, ${y}px)` : "",
  ].filter(Boolean);
  return { transform: parts.join(" ") };
}

/** @deprecated Utiliser `editorialHeadTuneShiftStyle`. */
export function editorialHeadTuneShiftXStyle(
  shiftX: number,
  baseTransform?: string,
): CSSProperties {
  return editorialHeadTuneShiftStyle(shiftX, 0, baseTransform);
}
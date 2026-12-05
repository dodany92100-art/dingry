import type { CSSProperties } from "react";

export const ATELIER_EDITORIAL_BLOCK_IDS = ["headline", "body", "surcharge"] as const;

export type AtelierEditorialBlockId = (typeof ATELIER_EDITORIAL_BLOCK_IDS)[number];

export type AtelierEditorialBlockShiftKey =
  | "headlineX"
  | "headlineY"
  | "headlineScale"
  | "bodyX"
  | "bodyY"
  | "bodyScale"
  | "surchargeX"
  | "surchargeY"
  | "surchargeScale";

export type AtelierEditorialBlockShift = Record<AtelierEditorialBlockShiftKey, number>;

export const ATELIER_EDITORIAL_BLOCK_SHIFT_BOUNDS: Record<
  AtelierEditorialBlockShiftKey,
  { min: number; max: number }
> = {
  headlineX: { min: -200, max: 200 },
  headlineY: { min: -120, max: 120 },
  headlineScale: { min: 72, max: 168 },
  bodyX: { min: -200, max: 200 },
  bodyY: { min: -120, max: 120 },
  bodyScale: { min: 72, max: 168 },
  surchargeX: { min: -200, max: 200 },
  surchargeY: { min: -120, max: 120 },
  surchargeScale: { min: 72, max: 168 },
};

export const ATELIER_EDITORIAL_BLOCK_SHIFT_ORDER: AtelierEditorialBlockShiftKey[] = [
  "headlineX",
  "headlineY",
  "headlineScale",
  "bodyX",
  "bodyY",
  "bodyScale",
  "surchargeX",
  "surchargeY",
  "surchargeScale",
];

export const ATELIER_EDITORIAL_BLOCK_SHIFT_STEP = 2;

export const DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT: AtelierEditorialBlockShift = {
  headlineX: 0,
  headlineY: 0,
  headlineScale: 100,
  bodyX: 0,
  bodyY: 0,
  bodyScale: 100,
  surchargeX: 0,
  surchargeY: 0,
  surchargeScale: 100,
};

export function isAtelierEditorialBlockScaleKey(
  key: AtelierEditorialBlockShiftKey,
): boolean {
  return key.endsWith("Scale");
}

export function atelierEditorialBlockShiftKey(
  block: AtelierEditorialBlockId,
  axis: "X" | "Y" | "Scale",
): AtelierEditorialBlockShiftKey {
  return `${block}${axis}` as AtelierEditorialBlockShiftKey;
}

export function atelierEditorialBlockFromShiftKey(
  key: AtelierEditorialBlockShiftKey,
): AtelierEditorialBlockId {
  if (key.startsWith("headline")) return "headline";
  if (key.startsWith("body")) return "body";
  return "surcharge";
}

export function atelierEditorialBlockAxisFromShiftKey(
  key: AtelierEditorialBlockShiftKey,
): "X" | "Y" | "Scale" {
  if (isAtelierEditorialBlockScaleKey(key)) return "Scale";
  if (key.endsWith("Y")) return "Y";
  return "X";
}

export function clampAtelierEditorialBlockShift(
  key: AtelierEditorialBlockShiftKey,
  value: number,
): number {
  if (!Number.isFinite(value)) return isAtelierEditorialBlockScaleKey(key) ? 100 : 0;
  const { min, max } = ATELIER_EDITORIAL_BLOCK_SHIFT_BOUNDS[key];
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function normalizeAtelierEditorialBlockShift(
  input: Partial<Record<AtelierEditorialBlockShiftKey, unknown>> | null | undefined,
): AtelierEditorialBlockShift {
  const read = (key: AtelierEditorialBlockShiftKey) =>
    typeof input?.[key] === "number" ? clampAtelierEditorialBlockShift(key, input[key]) : undefined;

  const next = { ...DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT };
  for (const key of ATELIER_EDITORIAL_BLOCK_SHIFT_ORDER) {
    const value = read(key);
    if (value !== undefined) next[key] = value;
  }
  return next;
}

export function atelierEditorialBlockStyle(
  shift: AtelierEditorialBlockShift,
  block: AtelierEditorialBlockId,
): CSSProperties | undefined {
  const x = shift[atelierEditorialBlockShiftKey(block, "X")];
  const y = shift[atelierEditorialBlockShiftKey(block, "Y")];
  const scale = shift[atelierEditorialBlockShiftKey(block, "Scale")];
  if (x === 0 && y === 0 && scale === 100) return undefined;
  const parts: string[] = [];
  if (x !== 0 || y !== 0) parts.push(`translate(${x}px, ${y}px)`);
  if (scale !== 100) parts.push(`scale(${scale / 100})`);
  return {
    transform: parts.join(" "),
    transformOrigin: "left top",
  };
}
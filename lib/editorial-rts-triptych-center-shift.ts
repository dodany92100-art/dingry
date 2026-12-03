import type { CSSProperties } from "react";

export const RTS_TRIPTYCH_CENTER_SHIFT_MIN = -160;
export const RTS_TRIPTYCH_CENTER_SHIFT_MAX = 160;

export type RtsTriptychBlockId = "symbol" | "title" | "copy" | "cta";

export type RtsTriptychBlockShifts = Record<RtsTriptychBlockId, number>;

export const RTS_TRIPTYCH_BLOCK_LABELS: Record<RtsTriptychBlockId, string> = {
  symbol: "Symbole X",
  title: "Titre or",
  copy: "Texte",
  cta: "Bouton",
};

export const RTS_TRIPTYCH_BLOCK_IDS: readonly RtsTriptychBlockId[] = [
  "symbol",
  "title",
  "copy",
  "cta",
] as const;

export const DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS: RtsTriptychBlockShifts = {
  symbol: 0,
  title: 0,
  copy: 0,
  cta: 0,
};

/** @deprecated Ancien scalaire unique — migration automatique vers les 4 blocs. */
export const DEFAULT_RTS_TRIPTYCH_CENTER_SHIFT_PX = 0;

export function clampRtsTriptychCenterShiftPx(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(
    RTS_TRIPTYCH_CENTER_SHIFT_MAX,
    Math.max(RTS_TRIPTYCH_CENTER_SHIFT_MIN, Math.round(value)),
  );
}

export function normalizeRtsTriptychBlockShifts(input: unknown): RtsTriptychBlockShifts {
  const base = { ...DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS };
  if (!input || typeof input !== "object") return base;
  const record = input as Record<string, unknown>;

  const nested =
    record.rtsTriptychBlockShifts && typeof record.rtsTriptychBlockShifts === "object"
      ? (record.rtsTriptychBlockShifts as Record<string, unknown>)
      : record;

  for (const id of Object.keys(base) as RtsTriptychBlockId[]) {
    const raw = nested[id];
    if (typeof raw === "number") base[id] = clampRtsTriptychCenterShiftPx(raw);
  }

  const legacy = record.rtsTriptychCenterShiftPx;
  if (typeof legacy === "number") {
    const y = clampRtsTriptychCenterShiftPx(legacy);
    if (base.title === 0) base.title = y;
    if (base.copy === 0) base.copy = y;
    if (base.cta === 0) base.cta = y;
  }

  return base;
}

/** Compat hook scalaire / corps API hérité. */
export function normalizeRtsTriptychCenterShiftPx(input: unknown): number {
  return normalizeRtsTriptychBlockShifts(input).title;
}

export function rtsTriptychCenterShiftStyle(shifts: RtsTriptychBlockShifts): CSSProperties {
  const s = normalizeRtsTriptychBlockShifts(shifts);
  return {
    "--e-rts-symbol-y": `${s.symbol}px`,
    "--e-rts-title-y": `${s.title}px`,
    "--e-rts-copy-y": `${s.copy}px`,
    "--e-rts-cta-y": `${s.cta}px`,
  } as CSSProperties;
}
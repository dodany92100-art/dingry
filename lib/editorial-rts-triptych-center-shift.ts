import type { CSSProperties } from "react";

/** Décalage vertical admin RTS · % de la hauteur de la colonne centrale (unités `cqh` en CSS). */
export const RTS_TRIPTYCH_CENTER_SHIFT_MIN = -35;
export const RTS_TRIPTYCH_CENTER_SHIFT_MAX = 35;

/** Hauteur de référence pour migrer les anciennes valeurs px → %. */
const RTS_TRIPTYCH_LEGACY_PX_REF_HEIGHT = 520;
/** Au-delà de ce seuil absolu, une valeur stockée est traitée comme px legacy. */
const RTS_TRIPTYCH_LEGACY_PX_THRESHOLD = 36;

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

/** Incrémenter pour ignorer les décalages admin hérités (refonte mise en page). */
export const RTS_TRIPTYCH_SHIFT_LAYOUT_VERSION = 2;

/** @deprecated Ancien scalaire unique — migration automatique vers les 4 blocs. */
export const DEFAULT_RTS_TRIPTYCH_CENTER_SHIFT_PX = 0;

export function clampRtsTriptychBlockShiftPct(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(
    RTS_TRIPTYCH_CENTER_SHIFT_MAX,
    Math.max(RTS_TRIPTYCH_CENTER_SHIFT_MIN, Math.round(value)),
  );
}

/** @deprecated Nom historique (px) — valeurs en % hauteur colonne. */
export function clampRtsTriptychCenterShiftPx(value: number): number {
  return clampRtsTriptychBlockShiftPct(value);
}

function pxLegacyToPct(px: number): number {
  return clampRtsTriptychBlockShiftPct(
    Math.round((px / RTS_TRIPTYCH_LEGACY_PX_REF_HEIGHT) * 100),
  );
}

function coerceStoredShift(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  if (Math.abs(raw) >= RTS_TRIPTYCH_LEGACY_PX_THRESHOLD) {
    return pxLegacyToPct(raw);
  }
  return clampRtsTriptychBlockShiftPct(raw);
}

export function normalizeRtsTriptychBlockShifts(input: unknown): RtsTriptychBlockShifts {
  const base = { ...DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS };
  if (!input || typeof input !== "object") return base;
  const record = input as Record<string, unknown>;

  const nested =
    record.rtsTriptychBlockShifts && typeof record.rtsTriptychBlockShifts === "object"
      ? (record.rtsTriptychBlockShifts as Record<string, unknown>)
      : record;

  const layoutVersion =
    typeof record.layoutVersion === "number" ? record.layoutVersion : 0;

  const hasBlockNumbers = RTS_TRIPTYCH_BLOCK_IDS.some((id) => typeof nested[id] === "number");

  /** Anciens payloads sans blocs v2 → défaut (refonte layout). */
  if (!hasBlockNumbers && layoutVersion < RTS_TRIPTYCH_SHIFT_LAYOUT_VERSION) {
    return base;
  }

  for (const id of RTS_TRIPTYCH_BLOCK_IDS) {
    const raw = nested[id];
    if (typeof raw === "number") base[id] = coerceStoredShift(raw);
  }

  if (!hasBlockNumbers) {
    const legacy = record.rtsTriptychCenterShiftPx;
    if (typeof legacy === "number") {
      const y = pxLegacyToPct(legacy);
      if (base.title === 0) base.title = y;
      if (base.copy === 0) base.copy = y;
      if (base.cta === 0) base.cta = y;
    }
  }

  return base;
}

/** Compat hook scalaire / corps API hérité. */
export function normalizeRtsTriptychCenterShiftPx(input: unknown): number {
  return normalizeRtsTriptychBlockShifts(input).title;
}

/** Pixels de drag → % hauteur colonne (canvas admin). */
export function rtsTriptychShiftDeltaFromPointer(
  deltaPx: number,
  containerHeightPx: number,
): number {
  if (!Number.isFinite(deltaPx) || !Number.isFinite(containerHeightPx) || containerHeightPx < 48) {
    return 0;
  }
  return (deltaPx / containerHeightPx) * 100;
}

/** Variables CSS unitaires (% → `calc(var * 1cqh)` sur `.triptychCenter`). */
export function rtsTriptychCenterShiftStyle(shifts: RtsTriptychBlockShifts): CSSProperties {
  return {
    "--e-rts-symbol-y": String(clampRtsTriptychBlockShiftPct(shifts.symbol)),
    "--e-rts-title-y": String(clampRtsTriptychBlockShiftPct(shifts.title)),
    "--e-rts-copy-y": String(clampRtsTriptychBlockShiftPct(shifts.copy)),
    "--e-rts-cta-y": String(clampRtsTriptychBlockShiftPct(shifts.cta)),
  } as CSSProperties;
}
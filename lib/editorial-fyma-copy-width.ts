export const FYMA_COPY_WIDTH_MIN = 72;
export const FYMA_COPY_WIDTH_MAX = 132;
export const DEFAULT_FYMA_COPY_WIDTH_PERCENT = 100;

export function clampFymaCopyWidthPercent(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_FYMA_COPY_WIDTH_PERCENT;
  return Math.min(
    FYMA_COPY_WIDTH_MAX,
    Math.max(FYMA_COPY_WIDTH_MIN, Math.round(value)),
  );
}

export function normalizeFymaCopyWidthPercent(input: unknown): number {
  if (typeof input === "number") return clampFymaCopyWidthPercent(input);
  if (input && typeof input === "object" && "fymaCopyWidthPercent" in input) {
    const raw = (input as { fymaCopyWidthPercent: unknown }).fymaCopyWidthPercent;
    if (typeof raw === "number") return clampFymaCopyWidthPercent(raw);
  }
  return DEFAULT_FYMA_COPY_WIDTH_PERCENT;
}

/** Largeur max du bloc manifeste (rem à 100 %). */
export const FYMA_COPY_BASE_MAX_REM = 26;

export function fymaCopyBlockStyle(widthPercent: number): { maxWidth: string } {
  const factor = clampFymaCopyWidthPercent(widthPercent) / 100;
  return { maxWidth: `${FYMA_COPY_BASE_MAX_REM * factor}rem` };
}
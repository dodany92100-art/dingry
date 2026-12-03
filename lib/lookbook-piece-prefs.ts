import type { LookbookCollageAspect, LookbookFrameStyle } from "@/lib/lookbook-moodboard";

const FRAME_VALUES = new Set<LookbookFrameStyle>(["bare", "archive", "polaroid"]);
const ASPECT_VALUES = new Set<LookbookCollageAspect>(["portrait", "square", "landscape"]);

/** `null` = auto · `undefined` = valeur invalide. */
export function parseLookbookFrameStyleInput(raw: string): LookbookFrameStyle | null | undefined {
  const value = raw.trim().toLowerCase();
  if (!value || value === "auto") return null;
  if (FRAME_VALUES.has(value as LookbookFrameStyle)) return value as LookbookFrameStyle;
  return undefined;
}

export function parseLookbookPieceAspectInput(raw: string): LookbookCollageAspect | null | undefined {
  const value = raw.trim().toLowerCase();
  if (!value || value === "auto") return null;
  if (ASPECT_VALUES.has(value as LookbookCollageAspect)) return value as LookbookCollageAspect;
  return undefined;
}

export function normalizeStoredLookbookFrameStyle(value: unknown): LookbookFrameStyle | null {
  if (typeof value !== "string") return null;
  return parseLookbookFrameStyleInput(value) ?? null;
}

export function normalizeStoredLookbookPieceAspect(value: unknown): LookbookCollageAspect | null {
  if (typeof value !== "string") return null;
  return parseLookbookPieceAspectInput(value) ?? null;
}
import type { LookbookCollageAspect, LookbookFrameStyle } from "@/lib/lookbook-moodboard";
import { parseLookbookFrameStyleInput, parseLookbookPieceAspectInput } from "@/lib/lookbook-piece-prefs";

type ParseResult = {
  error?: string;
  fields: {
    title?: string;
    caption?: string;
    sortOrder?: number;
    frameStyle?: LookbookFrameStyle | null;
    pieceAspect?: LookbookCollageAspect | null;
  };
};

function formHasKey(source: FormData | Record<string, unknown>, key: string): boolean {
  return source instanceof FormData ? source.has(key) : Object.prototype.hasOwnProperty.call(source, key);
}

function readString(value: FormDataEntryValue | unknown): string {
  if (typeof value === "string") return value.trim();
  return "";
}

function readSortOrder(value: FormDataEntryValue | unknown): number | undefined {
  if (typeof value === "string" && value.trim()) {
    const n = Number(value);
    if (Number.isInteger(n) && n >= 0) return n;
  }
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  return undefined;
}

export function parseLookbookFields(
  source: FormData | Record<string, unknown>,
  options?: { partial?: boolean },
): ParseResult {
  const partial = options?.partial ?? false;
  const get = (key: string): FormDataEntryValue | unknown =>
    source instanceof FormData ? source.get(key) : source[key];

  const title = readString(get("title"));
  const caption = readString(get("caption"));
  const sortOrder = readSortOrder(get("sortOrder"));

  if (!partial && !title) {
    return { error: "Le titre est requis.", fields: {} };
  }

  const fields: ParseResult["fields"] = {
    ...(title ? { title } : {}),
    ...(caption || partial ? { caption } : {}),
    ...(sortOrder !== undefined ? { sortOrder } : {}),
  };

  if (formHasKey(source, "frameStyle")) {
    const frameStyle = parseLookbookFrameStyleInput(readString(get("frameStyle")));
    if (frameStyle === undefined) {
      return { error: "Cadre invalide (auto, nu, contour blanc ou polaroid).", fields: {} };
    }
    fields.frameStyle = frameStyle;
  }

  if (formHasKey(source, "pieceAspect")) {
    const pieceAspect = parseLookbookPieceAspectInput(readString(get("pieceAspect")));
    if (pieceAspect === undefined) {
      return { error: "Format invalide (auto, portrait, carré ou paysage).", fields: {} };
    }
    fields.pieceAspect = pieceAspect;
  }

  return { fields };
}

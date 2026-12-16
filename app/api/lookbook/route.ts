import { NextResponse } from "next/server";
import { loadStoreReadOnly, publicLookbookSlides, StoreUnavailableError } from "@/lib/admin/store";
import type { LookbookFrameStyle, LookbookPieceAspect } from "@/lib/admin/types";
import { jsonNoStore } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function toPublicSlide(slide: {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  frameStyle: LookbookFrameStyle | null;
  pieceAspect: LookbookPieceAspect | null;
}) {
  return {
    id: slide.id,
    title: slide.title,
    caption: slide.caption,
    image: slide.imageUrl,
    ...(slide.frameStyle ? { frameStyle: slide.frameStyle } : {}),
    ...(slide.pieceAspect ? { pieceAspect: slide.pieceAspect } : {}),
  };
}

export async function GET() {
  try {
    const store = await loadStoreReadOnly();
    const slides = [...publicLookbookSlides(store)]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(toPublicSlide)
      .filter((slide) => slide.image.trim().length > 0);
    return jsonNoStore({ slides });
  } catch (error) {
    if (error instanceof StoreUnavailableError) {
      return jsonNoStore({ error: "Lookbook momentanément indisponible." }, { status: 503 });
    }
    return jsonNoStore({ error: "Lookbook momentanément indisponible." }, { status: 500 });
  }
}

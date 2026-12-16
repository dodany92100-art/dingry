export function isLookbookVideoUrl(url: string): boolean {
  return /\.(mp4|webm)(\?|#|$)/i.test(url.trim());
}

export type LookbookCollageAspect = "portrait" | "square" | "landscape";

export type LookbookFrameStyle = "archive" | "polaroid" | "bare";

export type LookbookCollageSlot = {
  top: string;
  left: string;
  width: string;
  aspect: LookbookCollageAspect;
  zIndex: number;
  frame: LookbookFrameStyle;
  /** Encart 9:16 (vidéo lifestyle) · max 2 dans le moodboard + 1 cadre téléphone */
  videoEncart?: boolean;
  /** Déplacement parallax (scroll) · px */
  parallax: number;
};

/** Jusqu’à 3 vidéos en vitrine : cadre téléphone + 2 encarts collage. */
export const LOOKBOOK_MAX_SURFACE_VIDEOS = 3;

/** Indices des emplacements collage réservés aux vidéos (après le cadre téléphone). */
export const LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES: readonly number[] = [5, 15];

/** Nombre de cases fixes de la matrice vitrine (placeholders si visuel absent). */
export const LOOKBOOK_MATRIX_SLOT_COUNT = 28;

/** Inclinaison cadre téléphone (effet magazine). */
export const LOOKBOOK_PHONE_TILT_DEG = -2.75;

/** Inclinaisons collage par slot · alternées, max ±6.5°. */
const LOOKBOOK_SLOT_TILT_DEG: readonly number[] = [
  -5.5, 4.5, -3.25, 3.75, -2.5, 5.25, -4.25, 3.5, -6, 2.75, -3.5, 4.75, -2.25, 3.25, -5, 2.15,
  -4.75, 3.85, 4.25, -3.6, 5.1, -2.85, -3.15, 4.35, -2.65, 3.55, -4.05, 2.95,
];

export function lookbookSlotTiltDeg(slotIndex: number): number {
  return LOOKBOOK_SLOT_TILT_DEG[slotIndex % LOOKBOOK_SLOT_TILT_DEG.length] ?? 0;
}

/** Échelle profondeur moodboard (z-index → taille relative). */
export function lookbookSlotDepthScale(zIndex: number): number {
  const t = Math.max(0, Math.min(1, (zIndex - 3) / 7));
  return Math.round((0.93 + t * 0.11) * 1000) / 1000;
}

/** Amplitude parallax scroll (px) selon la couche. */
export function lookbookSlotParallaxMul(zIndex: number): number {
  return Math.round((0.85 + (zIndex - 3) * 0.08) * 100) / 100;
}

/** Emplacements collage · matrice centrée (coin haut-gauche + nuage téléphone). */
export const LOOKBOOK_MONTAGE_SLOTS: readonly LookbookCollageSlot[] = [
  { top: "0%", left: "2%", width: "13%", aspect: "portrait", zIndex: 6, frame: "polaroid", parallax: 14 },
  { top: "3%", left: "13%", width: "11%", aspect: "square", zIndex: 5, frame: "archive", parallax: 12 },
  { top: "1%", left: "22%", width: "14%", aspect: "portrait", zIndex: 7, frame: "archive", parallax: 16 },
  { top: "5%", left: "52%", width: "15%", aspect: "square", zIndex: 4, frame: "polaroid", parallax: 10 },
  { top: "9%", left: "40%", width: "17%", aspect: "portrait", zIndex: 8, frame: "bare", parallax: 20 },
  {
    top: "11%",
    left: "58%",
    width: "13.5%",
    aspect: "portrait",
    zIndex: 8,
    frame: "bare",
    parallax: 22,
    videoEncart: true,
  },
  { top: "7%", left: "72%", width: "14%", aspect: "portrait", zIndex: 5, frame: "polaroid", parallax: 14 },
  { top: "17%", left: "1%", width: "14%", aspect: "square", zIndex: 6, frame: "archive", parallax: 16 },
  { top: "21%", left: "15%", width: "20%", aspect: "landscape", zIndex: 8, frame: "polaroid", parallax: 26 },
  { top: "19%", left: "34%", width: "14%", aspect: "portrait", zIndex: 5, frame: "bare", parallax: 14 },
  { top: "27%", left: "49%", width: "15%", aspect: "portrait", zIndex: 7, frame: "bare", parallax: 18 },
  { top: "31%", left: "64%", width: "14%", aspect: "portrait", zIndex: 9, frame: "polaroid", parallax: 24 },
  { top: "33%", left: "78%", width: "15%", aspect: "portrait", zIndex: 6, frame: "archive", parallax: 18 },
  { top: "39%", left: "6%", width: "15%", aspect: "portrait", zIndex: 5, frame: "bare", parallax: 16 },
  { top: "43%", left: "26%", width: "13%", aspect: "square", zIndex: 4, frame: "bare", parallax: 12 },
  {
    top: "45%",
    left: "43%",
    width: "12.5%",
    aspect: "portrait",
    zIndex: 8,
    frame: "bare",
    parallax: 20,
    videoEncart: true,
  },
  { top: "47%", left: "56%", width: "21%", aspect: "landscape", zIndex: 7, frame: "archive", parallax: 28 },
  { top: "51%", left: "73%", width: "14%", aspect: "square", zIndex: 5, frame: "archive", parallax: 14 },
  { top: "2%", left: "84%", width: "12%", aspect: "portrait", zIndex: 6, frame: "polaroid", parallax: 16 },
  { top: "20%", left: "86%", width: "10.5%", aspect: "square", zIndex: 5, frame: "archive", parallax: 14 },
  { top: "38%", left: "82%", width: "12.5%", aspect: "portrait", zIndex: 7, frame: "bare", parallax: 18 },
  { top: "57%", left: "85%", width: "11%", aspect: "portrait", zIndex: 6, frame: "polaroid", parallax: 16 },
  { top: "62%", left: "4%", width: "13%", aspect: "portrait", zIndex: 5, frame: "archive", parallax: 14 },
  { top: "66%", left: "18%", width: "12.5%", aspect: "square", zIndex: 6, frame: "polaroid", parallax: 16 },
  { top: "63%", left: "32%", width: "13%", aspect: "portrait", zIndex: 7, frame: "bare", parallax: 18 },
  { top: "69%", left: "46%", width: "16%", aspect: "landscape", zIndex: 5, frame: "archive", parallax: 20 },
  { top: "65%", left: "62%", width: "12%", aspect: "portrait", zIndex: 6, frame: "polaroid", parallax: 16 },
  { top: "71%", left: "74%", width: "11.5%", aspect: "square", zIndex: 4, frame: "bare", parallax: 12 },
] as const;

const COLLAGE_MAX_RIGHT_PCT = 96;

function clampCollageSlot(slot: LookbookCollageSlot): LookbookCollageSlot {
  const left = parseFloat(slot.left);
  const width = parseFloat(slot.width);
  const cappedWidth = Math.min(width, Math.max(10, COLLAGE_MAX_RIGHT_PCT - left));
  return { ...slot, width: `${cappedWidth}%` };
}

const FRAME_CYCLE: readonly LookbookFrameStyle[] = ["archive", "bare", "polaroid", "bare", "archive", "polaroid"];
const ASPECT_CYCLE: readonly LookbookCollageAspect[] = [
  "portrait",
  "square",
  "landscape",
  "portrait",
  "landscape",
  "square",
];

function overflowMontageSlot(index: number): LookbookCollageSlot {
  const band = index - LOOKBOOK_MONTAGE_SLOTS.length;
  const row = Math.floor(band / 2);
  return clampCollageSlot({
    top: `${Math.min(66, 6 + row * 8 + (band % 2) * 4)}%`,
    left: `${4 + (band % 6) * 13}%`,
    width: "12%",
    aspect: aspectForIndex(index),
    zIndex: 3 + (index % 6),
    frame: FRAME_CYCLE[index % FRAME_CYCLE.length] ?? "bare",
    parallax: 10 + (index % 4) * 3,
  });
}

function aspectForIndex(index: number): LookbookCollageAspect {
  return ASPECT_CYCLE[index % ASPECT_CYCLE.length] ?? "portrait";
}

export function collageSlotForIndex(index: number, _totalCollage?: number): LookbookCollageSlot {
  const preset = LOOKBOOK_MONTAGE_SLOTS[index];
  if (preset) {
    return clampCollageSlot({ ...preset, zIndex: preset.zIndex + (index % 2) });
  }
  return overflowMontageSlot(index);
}

function collageSlotExtentPercent(slot: LookbookCollageSlot): number {
  const top = parseFloat(slot.top);
  const width = parseFloat(slot.width);
  const heightFactor = slot.videoEncart
    ? 16 / 9
    : slot.aspect === "portrait"
      ? 4 / 3
      : slot.aspect === "landscape"
        ? 3 / 4
        : 1;
  const framePad = slot.frame === "polaroid" ? width * 0.18 : 0;
  return top + width * heightFactor * 0.48 + framePad;
}

/** Hauteur scène calée sur l’étendue réelle du collage. */
export function lookbookStageMinHeightCss(
  collageCount: number,
  hasPhoneFrame = false,
  fullMatrix = false,
): string {
  if (collageCount === 0 && !hasPhoneFrame && !fullMatrix) {
    return "clamp(22rem, 36vw, 28rem)";
  }

  const slotsToMeasure = fullMatrix
    ? Math.min(LOOKBOOK_MATRIX_SLOT_COUNT, LOOKBOOK_MONTAGE_SLOTS.length)
    : collageCount;

  let collageExtent = slotsToMeasure > 0 ? 0 : 28;
  for (let i = 0; i < slotsToMeasure; i++) {
    collageExtent = Math.max(collageExtent, collageSlotExtentPercent(collageSlotForIndex(i, slotsToMeasure)));
  }

  const phoneExtent = hasPhoneFrame ? 56 : 0;
  const span = Math.min(78, Math.max(collageExtent + 6, phoneExtent));

  const minRem = Math.round(26 + (span / 100) * 16);
  const maxRem = Math.min(46, minRem + 6);
  const vwMid = Math.round(38 + (span / 100) * 12);

  return `clamp(${minRem}rem, ${vwMid}vw, ${maxRem}rem)`;
}

export type LookbookMontagePartition<T extends { image: string }> = {
  phoneSlide: T | null;
  collageSlides: T[];
};

export type LookbookCollagePlacement<T extends { image: string }> = {
  slotIndex: number;
  slide: T;
};

/** Place les vidéos collage sur les encarts 9:16 réservés, les photos sur les autres slots. */
export function buildCollagePlacements<T extends { image: string }>(
  collageSlides: readonly T[],
): LookbookCollagePlacement<T>[] {
  if (collageSlides.length === 0) return [];

  const videos = collageSlides.filter((slide) => isLookbookVideoUrl(slide.image));
  const stills = collageSlides.filter((slide) => !isLookbookVideoUrl(slide.image));
  const encartVideos = videos.slice(0, LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES.length);
  const overflowMedia = [...stills, ...videos.slice(encartVideos.length)];

  const placements: LookbookCollagePlacement<T>[] = [];
  const usedSlots = new Set<number>();

  encartVideos.forEach((slide, encartIndex) => {
    const slotIndex = LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES[encartIndex];
    if (slotIndex === undefined) return;
    placements.push({ slotIndex, slide });
    usedSlots.add(slotIndex);
  });

  let nextSlot = 0;
  for (const slide of overflowMedia) {
    while (usedSlots.has(nextSlot)) nextSlot += 1;
    placements.push({ slotIndex: nextSlot, slide });
    usedSlots.add(nextSlot);
    nextSlot += 1;
  }

  return placements.sort((a, b) => a.slotIndex - b.slotIndex);
}

export type LookbookMatrixCell<T extends { image: string }> = {
  slotIndex: number;
  slide: T | null;
};

/** Matrice fixe : une case par emplacement, `null` = encadré vide vitrine. */
export function buildLookbookMatrix<T extends { image: string }>(
  collageSlides: readonly T[],
): LookbookMatrixCell<T>[] {
  const placements = buildCollagePlacements(collageSlides);
  const slideBySlot = new Map(placements.map((item) => [item.slotIndex, item.slide]));
  const slotCount = Math.min(LOOKBOOK_MATRIX_SLOT_COUNT, LOOKBOOK_MONTAGE_SLOTS.length);
  return Array.from({ length: slotCount }, (_, slotIndex) => ({
    slotIndex,
    slide: slideBySlot.get(slotIndex) ?? null,
  }));
}

/** Cadre 9:16 = 1ʳᵉ vidéo · jusqu’à 2 encarts vidéo collage · sinon 1ʳᵉ photo au téléphone. */
export function partitionLookbookMontage<T extends { image: string }>(
  slides: readonly T[],
): LookbookMontagePartition<T> {
  if (slides.length === 0) {
    return { phoneSlide: null, collageSlides: [] };
  }

  const videos = slides.filter((slide) => isLookbookVideoUrl(slide.image));
  const stills = slides.filter((slide) => !isLookbookVideoUrl(slide.image));

  if (videos.length === 0) {
    return {
      phoneSlide: stills[0] ?? null,
      collageSlides: stills.slice(1),
    };
  }

  const phoneSlide = videos[0] ?? null;
  const collageSlides = [...stills, ...videos.slice(1)];

  return { phoneSlide, collageSlides };
}

export type LookbookSlidePiecePrefs = {
  frameStyle?: LookbookFrameStyle | null;
  pieceAspect?: LookbookCollageAspect | null;
};

/** Cadre et ratio effectifs : préférences CRM si renseignées, sinon emplacement moodboard. */
export function resolveLookbookPieceStyle(
  slot: Pick<LookbookCollageSlot, "frame" | "aspect" | "videoEncart">,
  prefs?: LookbookSlidePiecePrefs | null,
): { frame: LookbookFrameStyle; aspect: LookbookCollageAspect; videoEncart: boolean } {
  const videoEncart = Boolean(slot.videoEncart);
  return {
    frame: prefs?.frameStyle ?? slot.frame,
    aspect: videoEncart ? slot.aspect : (prefs?.pieceAspect ?? slot.aspect),
    videoEncart,
  };
}
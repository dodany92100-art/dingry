import { describe, expect, it } from "vitest";
import {
  buildCollagePlacements,
  buildLookbookMatrix,
  collageSlotForIndex,
  LOOKBOOK_MATRIX_SLOT_COUNT,
  isLookbookVideoUrl,
  lookbookSlotDepthScale,
  lookbookSlotTiltDeg,
  lookbookStageMinHeightCss,
  partitionLookbookMontage,
  resolveLookbookPieceStyle,
  LOOKBOOK_MONTAGE_SLOTS,
  LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES,
} from "@/lib/lookbook-moodboard";

describe("lookbook-moodboard", () => {
  it("détecte les URLs vidéo lookbook", () => {
    expect(isLookbookVideoUrl("https://cdn.test/clip.mp4")).toBe(true);
    expect(isLookbookVideoUrl("https://cdn.test/frame.jpg")).toBe(false);
  });

  it("partition : vidéo (ou 1ʳᵉ slide) dans le cadre 9:16, reste au moodbook", () => {
    const slides = [
      { image: "a.jpg" },
      { image: "b.mp4" },
      { image: "c.jpg" },
    ];
    const { phoneSlide, collageSlides } = partitionLookbookMontage(slides);
    expect(phoneSlide?.image).toBe("b.mp4");
    expect(collageSlides).toHaveLength(2);
    expect(collageSlides.map((s) => s.image)).toEqual(["a.jpg", "c.jpg"]);
  });

  it("placement : jusqu’à 2 vidéos sur encarts 9:16 réservés", () => {
    const { collageSlides } = partitionLookbookMontage([
      { image: "hero.mp4" },
      { image: "a.jpg" },
      { image: "b.mp4" },
      { image: "c.mp4" },
      { image: "d.jpg" },
    ]);
    const placements = buildCollagePlacements(collageSlides);
    const videoSlots = placements
      .filter((p) => /\.mp4$/i.test(p.slide.image))
      .map((p) => p.slotIndex);
    expect(videoSlots).toEqual([
      LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES[0],
      LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES[1],
    ]);
    expect(collageSlotForIndex(LOOKBOOK_VIDEO_ENCART_SLOT_INDEXES[0]!, collageSlides.length).videoEncart).toBe(
      true,
    );
  });

  it("hauteur scène bornée (pas de min-height catalogue)", () => {
    const many = lookbookStageMinHeightCss(14, false);
    expect(many).toMatch(/clamp\(\d+rem,/);
    const match = many.match(/clamp\((\d+)rem/);
    expect(Number(match?.[1])).toBeLessThanOrEqual(40);

    const few = lookbookStageMinHeightCss(2, false);
    const fewMatch = few.match(/clamp\((\d+)rem/);
    expect(Number(fewMatch?.[1])).toBeLessThanOrEqual(36);
  });

  it("matrice : 16 emplacements dont placeholders", () => {
    const matrix = buildLookbookMatrix([{ image: "a.jpg" }, { image: "b.jpg" }]);
    expect(matrix).toHaveLength(LOOKBOOK_MATRIX_SLOT_COUNT);
    expect(matrix.filter((cell) => cell.slide !== null).length).toBe(2);
    expect(matrix.some((cell) => cell.slide === null)).toBe(true);
  });

  it("profondeur moodboard selon z-index", () => {
    expect(lookbookSlotDepthScale(4)).toBeLessThan(lookbookSlotDepthScale(9));
    expect(lookbookSlotDepthScale(9)).toBeGreaterThan(1);
  });

  it("inclinaisons magazine alternées", () => {
    expect(lookbookSlotTiltDeg(0)).toBe(-5.5);
    expect(lookbookSlotTiltDeg(1)).toBe(4.5);
    expect(Math.abs(lookbookSlotTiltDeg(3))).toBeLessThanOrEqual(6.5);
  });

  it("coin haut-gauche couvert", () => {
    const topLeft = LOOKBOOK_MONTAGE_SLOTS.filter((slot) => {
      const top = parseFloat(slot.top);
      const left = parseFloat(slot.left);
      return top <= 8 && left <= 24;
    });
    expect(topLeft.length).toBeGreaterThanOrEqual(3);
  });

  it("resolve : préférences CRM surchargent le slot", () => {
    const slot = collageSlotForIndex(0, 8);
    expect(resolveLookbookPieceStyle(slot, { frameStyle: "polaroid", pieceAspect: "square" }).frame).toBe(
      "polaroid",
    );
    expect(resolveLookbookPieceStyle(slot, { frameStyle: "polaroid", pieceAspect: "square" }).aspect).toBe(
      "square",
    );
    expect(resolveLookbookPieceStyle(slot, null).frame).toBe(slot.frame);
  });

  it("bande droite : emplacements ≥ 82 %", () => {
    const rightSlots = LOOKBOOK_MONTAGE_SLOTS.filter((slot) => parseFloat(slot.left) >= 82);
    expect(rightSlots.length).toBeGreaterThanOrEqual(4);
  });

  it("22 emplacements montage distincts", () => {
    expect(LOOKBOOK_MONTAGE_SLOTS).toHaveLength(22);
    expect(LOOKBOOK_MATRIX_SLOT_COUNT).toBe(22);
    const a = collageSlotForIndex(0, 12);
    const b = collageSlotForIndex(1, 12);
    expect(`${a.top}|${a.left}`).not.toBe(`${b.top}|${b.left}`);
  });
});
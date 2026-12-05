import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOOKBOOK_HEADER_SHIFT,
  lookbookHeaderShiftForVitrine,
  lookbookHeaderShiftsEqual,
  normalizeLookbookHeaderShift,
} from "@/lib/lookbook-header-shift";

describe("lookbookHeaderShift", () => {
  it("normalise les défauts", () => {
    expect(normalizeLookbookHeaderShift({})).toEqual(DEFAULT_LOOKBOOK_HEADER_SHIFT);
  });

  it("clamp X et Y", () => {
    const next = normalizeLookbookHeaderShift({
      logo: 900,
      logoY: -200,
    });
    expect(next.logo).toBe(480);
    expect(next.logoY).toBe(-120);
  });

  it("masque Y en vitrine hors preview", () => {
    const raw = normalizeLookbookHeaderShift({ logo: 12, logoY: 40 });
    const vitrine = lookbookHeaderShiftForVitrine(raw, { previewTuning: false });
    expect(vitrine.logo).toBe(12);
    expect(vitrine.logoY).toBe(0);
  });

  it("égalité", () => {
    expect(
      lookbookHeaderShiftsEqual(DEFAULT_LOOKBOOK_HEADER_SHIFT, { ...DEFAULT_LOOKBOOK_HEADER_SHIFT }),
    ).toBe(true);
  });
});
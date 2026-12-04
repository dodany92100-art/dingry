import { describe, expect, it } from "vitest";
import {
  clampFooterColumnShift,
  footerColumnShiftForVitrine,
  normalizeFooterColumnShift,
} from "./footer-column-shift";

describe("footer column shift", () => {
  it("laisse 0 au centre", () => {
    expect(clampFooterColumnShift(0)).toBe(0);
  });

  it("borne le décalage", () => {
    expect(clampFooterColumnShift(999)).toBe(480);
    expect(clampFooterColumnShift(-2000)).toBe(-480);
  });

  it("neutralise Y et borne le X en vitrine", () => {
    const raw = normalizeFooterColumnShift({
      legal: 240,
      legalY: -360,
      boutiqueY: 104,
      marque: 16,
    });
    const vitrine = footerColumnShiftForVitrine(raw, { previewTuning: false });
    expect(vitrine.legal).toBe(240);
    expect(vitrine.legalY).toBe(0);
    expect(vitrine.boutiqueY).toBe(0);
    expect(vitrine.marque).toBe(16);
    expect(footerColumnShiftForVitrine(raw, { previewTuning: true })).toEqual(raw);
  });

  it("ignore une valeur illisible", () => {
    expect(normalizeFooterColumnShift({ marque: Number.NaN, boutique: "12", legal: 8 })).toEqual({
      marque: 0,
      boutique: 0,
      legal: 8,
      logo: 0,
      instagram: 0,
      marqueY: 0,
      boutiqueY: 0,
      legalY: 0,
      logoY: 0,
      instagramY: 0,
    });
  });
});

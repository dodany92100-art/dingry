import { describe, expect, it } from "vitest";
import {
  clampEditorialHeadLogoScale,
  DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP,
  normalizeEditorialHeadLogoScaleMap,
} from "@/lib/editorial-heritage-head-logo-scale";

describe("editorial-heritage-head-logo-scale", () => {
  it("clamp les valeurs hors bornes", () => {
    expect(clampEditorialHeadLogoScale(50)).toBe(65);
    expect(clampEditorialHeadLogoScale(200)).toBe(180);
    expect(clampEditorialHeadLogoScale(102.2)).toBe(102);
  });

  it("normalise les tailles par bandeau", () => {
    expect(normalizeEditorialHeadLogoScaleMap(null)).toEqual(DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP);
    expect(
      normalizeEditorialHeadLogoScaleMap({
        dingry: 88,
        rockTheStreet: 115,
        fyma: 92,
      }),
    ).toEqual({
      dingry: 88,
      rockTheStreet: 115,
      fyma: 92,
    });
  });
});
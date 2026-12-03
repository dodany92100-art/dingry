import { describe, expect, it } from "vitest";
import {
  clampFymaMediaScalePercent,
  DEFAULT_FYMA_MEDIA_SCALE_PERCENT,
  normalizeFymaMediaScalePercent,
} from "@/lib/editorial-fyma-media-scale";

describe("editorial-fyma-media-scale", () => {
  it("normalise le corps API", () => {
    expect(normalizeFymaMediaScalePercent({ fymaMediaScalePercent: 120 })).toBe(120);
    expect(normalizeFymaMediaScalePercent(undefined)).toBe(DEFAULT_FYMA_MEDIA_SCALE_PERCENT);
  });

  it("borne le pourcentage", () => {
    expect(clampFymaMediaScalePercent(40)).toBe(85);
    expect(clampFymaMediaScalePercent(200)).toBe(160);
  });
});
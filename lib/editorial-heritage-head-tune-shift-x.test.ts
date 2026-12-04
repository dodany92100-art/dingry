import { describe, expect, it } from "vitest";
import {
  clampEditorialHeadTuneShiftX,
  editorialHeadTuneShiftKey,
  editorialHeadTuneShiftYKey,
  readEditorialHeadTuneShiftY,
  normalizeEditorialHeadTuneShiftXMap,
} from "@/lib/editorial-heritage-head-tune-shift-x";

describe("editorial-heritage-head-tune-shift-x", () => {
  it("borne le décalage horizontal", () => {
    expect(clampEditorialHeadTuneShiftX(400)).toBe(160);
    expect(clampEditorialHeadTuneShiftX(-400)).toBe(-160);
  });

  it("normalise les clés banner:module", () => {
    const map = normalizeEditorialHeadTuneShiftXMap({
      [editorialHeadTuneShiftKey("fyma", "headLogo")]: 24,
      [editorialHeadTuneShiftKey("dingry", "previewCopy")]: -12,
      noise: 9,
    });
    expect(map["fyma:headLogo"]).toBe(24);
    expect(map["dingry:previewCopy"]).toBe(-12);
    expect(map.noise).toBe(9);
  });

  it("lit le décalage vertical par clé :y", () => {
    const map = normalizeEditorialHeadTuneShiftXMap({
      [editorialHeadTuneShiftYKey("dingry", "previewCopy")]: 24,
    });
    expect(readEditorialHeadTuneShiftY(map, "dingry", "previewCopy")).toBe(24);
  });
});
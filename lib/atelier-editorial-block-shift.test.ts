import { describe, expect, it } from "vitest";
import {
  atelierEditorialBlockStyle,
  DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT,
  normalizeAtelierEditorialBlockShift,
} from "@/lib/atelier-editorial-block-shift";

describe("atelier-editorial-block-shift", () => {
  it("normalise les défauts", () => {
    expect(normalizeAtelierEditorialBlockShift({})).toEqual(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT);
  });

  it("clamp X, Y et taille", () => {
    const next = normalizeAtelierEditorialBlockShift({
      headlineX: 400,
      bodyY: -200,
      surchargeScale: 10,
    });
    expect(next.headlineX).toBe(200);
    expect(next.bodyY).toBe(-120);
    expect(next.surchargeScale).toBe(72);
  });

  it("style absent si neutre", () => {
    expect(atelierEditorialBlockStyle(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT, "headline")).toBeUndefined();
  });

  it("style translate + scale", () => {
    const shift = normalizeAtelierEditorialBlockShift({ headlineX: 8, headlineScale: 110 });
    expect(atelierEditorialBlockStyle(shift, "headline")).toEqual({
      "--dingry-tune-x": "8",
      "--dingry-tune-y": "0",
      "--dingry-tune-scale": "1.1",
    });
  });
});
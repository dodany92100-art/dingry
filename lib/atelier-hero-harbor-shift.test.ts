import { describe, expect, it } from "vitest";
import {
  clampAtelierHeroHarborShift,
  normalizeAtelierHeroHarborShift,
} from "./atelier-hero-harbor-shift";

describe("clampAtelierHeroHarborShift", () => {
  it("0 reste 0", () => {
    expect(clampAtelierHeroHarborShift("ctaY", 0)).toBe(0);
  });

  it("borne ctaY (plus de marge vers le bas)", () => {
    expect(clampAtelierHeroHarborShift("ctaY", 500)).toBe(160);
    expect(clampAtelierHeroHarborShift("ctaY", -500)).toBe(-90);
  });

  it("borne ctaX (pas hors cadre gauche)", () => {
    expect(clampAtelierHeroHarborShift("ctaX", -200)).toBe(-32);
    expect(clampAtelierHeroHarborShift("ctaX", 200)).toBe(96);
  });

  it("borne logo (trajectoire curseur = translate px)", () => {
    expect(clampAtelierHeroHarborShift("logoX", 200)).toBe(120);
    expect(clampAtelierHeroHarborShift("logoY", -200)).toBe(-120);
  });

  it("borne les tailles", () => {
    expect(clampAtelierHeroHarborShift("ctaScale", 40)).toBe(72);
    expect(clampAtelierHeroHarborShift("logoScale", 200)).toBe(128);
  });
});

describe("normalizeAtelierHeroHarborShift", () => {
  it("ignore NaN et garde les valeurs valides", () => {
    expect(
      normalizeAtelierHeroHarborShift({
        logoX: 12,
        logoY: Number.NaN,
        ctaX: "x",
        ctaY: -44,
      }),
    ).toEqual({
      logoX: 12,
      logoY: 0,
      logoScale: 100,
      ctaX: 0,
      ctaY: -44,
      ctaScale: 100,
    });
  });

  it("resserre les valeurs hors cadre historiques", () => {
    expect(
      normalizeAtelierHeroHarborShift({
        logoX: 0,
        logoY: 0,
        ctaX: -120,
        ctaY: -328,
        ctaScale: 115,
      }),
    ).toEqual({
      logoX: 0,
      logoY: 0,
      logoScale: 100,
      ctaX: -32,
      ctaY: -90,
      ctaScale: 115,
    });
  });
});
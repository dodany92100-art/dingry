import { describe, expect, it } from "vitest";
import {
  colorSwatchPdpStyle,
  swatchHexForColorLabel,
} from "@/lib/storefront/color-swatch-chip";

describe("swatchHexForColorLabel", () => {
  it("résout KING BLUE / PINK sur le bleu roi", () => {
    expect(swatchHexForColorLabel("KING BLUE / PINK").toLowerCase()).toBe("#1e3a8a");
  });

  it("résout les libellés simples", () => {
    expect(swatchHexForColorLabel("NOIR").toLowerCase()).toBe("#0c0c0c");
    expect(swatchHexForColorLabel("GRIS CHINÉ").toLowerCase()).toBe("#a1a1aa");
  });

  it("contour neutre par défaut (doré = classe sélection PDP)", () => {
    const noir = colorSwatchPdpStyle("BLACK");
    const blanc = colorSwatchPdpStyle("WHITE");
    expect(String(noir.border)).toContain("243 239 232");
    expect(String(blanc.border)).toContain("120 113 108");
  });
});
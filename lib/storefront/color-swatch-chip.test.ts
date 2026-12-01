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

  it("contour doré sur toutes les pastilles PDP", () => {
    const noir = colorSwatchPdpStyle("BLACK");
    const blanc = colorSwatchPdpStyle("WHITE");
    const bleu = colorSwatchPdpStyle("KING BLUE / PINK");
    expect(String(noir.border)).toContain("191 149 63");
    expect(String(blanc.border)).toContain("191 149 63");
    expect(String(bleu.border)).toContain("191 149 63");
  });
});
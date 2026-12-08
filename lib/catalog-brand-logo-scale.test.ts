import { describe, expect, it } from "vitest";
import {
  catalogBrandLogoScaleLabel,
  clampCatalogBrandLogoScale,
  DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP,
  normalizeCatalogBrandLogoScaleMap,
} from "@/lib/catalog-brand-logo-scale";

describe("catalog-brand-logo-scale", () => {
  it("clamp les valeurs hors bornes", () => {
    expect(clampCatalogBrandLogoScale(10)).toBe(42);
    expect(clampCatalogBrandLogoScale(120)).toBe(96);
    expect(clampCatalogBrandLogoScale(120, "ROCK THE STREET")).toBe(118);
    expect(clampCatalogBrandLogoScale(70.4)).toBe(70);
  });

  it("normalise les tailles par marque", () => {
    expect(normalizeCatalogBrandLogoScaleMap(null)).toEqual(DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP);
    expect(
      normalizeCatalogBrandLogoScaleMap({
        DINGRY: 72,
        "ROCK THE STREET": 55,
        FYMA: 80,
      }),
    ).toEqual({
      DINGRY: 72,
      "ROCK THE STREET": 55,
      FYMA: 80,
    });
  });

  it("libellés admin par marque", () => {
    expect(catalogBrandLogoScaleLabel("DINGRY")).toBe("DINGRY");
    expect(catalogBrandLogoScaleLabel("FYMA")).toBe("FYMA");
    expect(catalogBrandLogoScaleLabel("ROCK THE STREET")).toBe("Rock The Street");
  });

  it("migre l’ancien champ scalePercent global", () => {
    expect(normalizeCatalogBrandLogoScaleMap({ scalePercent: 66 })).toEqual({
      DINGRY: 66,
      "ROCK THE STREET": 66,
      FYMA: 66,
    });
  });
});
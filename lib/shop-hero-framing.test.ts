import { describe, expect, it } from "vitest";
import {
  adaptShopHeroFramingForCompact,
  shopHeroFocalAxisToOffsetPercent,
  shopHeroSymbolFramingStyle,
  snapShopHeroFramingAxis,
  snapShopHeroFramingScale,
  normalizeShopHeroSlideFraming,
  resolveShopHeroFraming,
  resolveShopHeroFramingForViewport,
  SHOP_HERO_SCALE_MAX,
} from "@/lib/shop-hero-framing";

describe("shop-hero-framing", () => {
  const defaults = { focalX: 50, focalY: 40, scale: 1 };

  it("clamp zoom", () => {
    expect(normalizeShopHeroSlideFraming({ scale: 9 }, defaults).scale).toBe(SHOP_HERO_SCALE_MAX);
  });

  it("lookbook dynamique hérite de lookbook-hero", () => {
    const map = { "lookbook-hero": { focalX: 48, focalY: 55, scale: 1.1 } };
    const resolved = resolveShopHeroFraming("lookbook-42", defaults, map);
    expect(resolved.focalY).toBe(55);
    expect(resolved.scale).toBe(1.1);
  });

  it("portrait sans mobile enregistré adoucit le cadrage desktop", () => {
    const slideDefault = { focalX: 50, focalY: 40, scale: 1 };
    const adapted = adaptShopHeroFramingForCompact(
      { focalX: 55, focalY: -12, scale: 1.4 },
      slideDefault,
    );
    expect(adapted.focalY).toBeGreaterThanOrEqual(24);
    expect(adapted.focalY).toBeLessThan(40);
    expect(adapted.scale).toBeLessThan(1.4);
  });

  it("aimant centre 50 % et zoom 100 %", () => {
    expect(snapShopHeroFramingAxis(48)).toBe(50);
    expect(snapShopHeroFramingAxis(61)).toBe(61);
    expect(snapShopHeroFramingScale(1.05)).toBe(1);
    expect(snapShopHeroFramingScale(1.12)).toBe(1.12);
  });

  it("trajectoire curseur : 50 % neutre, extrêmes symétriques", () => {
    expect(shopHeroFocalAxisToOffsetPercent(50)).toBe(0);
    expect(shopHeroFocalAxisToOffsetPercent(62)).toBe(-shopHeroFocalAxisToOffsetPercent(38));
    expect(shopHeroSymbolFramingStyle({ focalX: 50, focalY: 50, scale: 1 }).transform).toContain(
      "scale(1)",
    );
    expect(shopHeroSymbolFramingStyle({ focalX: 37, focalY: 9, scale: 1.27 }).transform).toMatch(
      /translate3d\(/,
    );
  });

  it("resolve compact privilégie mobile explicite", () => {
    const defaults = { focalX: 50, focalY: 40, scale: 1 };
    const map = {
      collection: {
        focalX: 55,
        focalY: -12,
        scale: 1,
        mobile: { focalX: 48, focalY: 36, scale: 1.05 },
      },
    };
    const compact = resolveShopHeroFramingForViewport("collection", defaults, map, true);
    expect(compact.focalX).toBe(48);
    expect(compact.focalY).toBe(36);
  });
});
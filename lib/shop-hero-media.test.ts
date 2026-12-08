import { describe, expect, it } from "vitest";
import { resolveShopHeroSlideImageUrl } from "@/lib/shop-hero-media";

describe("shop-hero-media", () => {
  it("override CRM prioritaire sur défaut", () => {
    const url = resolveShopHeroSlideImageUrl("collection", "/default.webp", {
      collection: "https://cdn.test/hero.webp",
    });
    expect(url).toBe("https://cdn.test/hero.webp");
  });

  it("lookbook-hero accepte l’override CRM puis retombe sur le symbole", () => {
    const symbolSrc = "/dingry/editorial/rock-the-street-symbol-cutout.png";
    const override = resolveShopHeroSlideImageUrl("lookbook-99", symbolSrc, {
      "lookbook-hero": "https://cdn.test/lb.webp",
    });
    expect(override).toBe("https://cdn.test/lb.webp");
    const fallback = resolveShopHeroSlideImageUrl("lookbook-hero", symbolSrc, {});
    expect(fallback).toBe(symbolSrc);
  });

});
import { describe, expect, it } from "vitest";
import { resolveShopHeroSlideImageUrl } from "@/lib/shop-hero-media";

describe("shop-hero-media", () => {
  it("override CRM prioritaire sur défaut", () => {
    const url = resolveShopHeroSlideImageUrl("collection", "/default.webp", {
      collection: "https://cdn.test/hero.webp",
    });
    expect(url).toBe("https://cdn.test/hero.webp");
  });

  it("lookbook-hero garde le symbole (ignore override CRM)", () => {
    const symbolSrc = "/dingry/editorial/rock-the-street-symbol-cutout.png";
    const url = resolveShopHeroSlideImageUrl("lookbook-99", symbolSrc, {
      "lookbook-hero": "https://cdn.test/lb.webp",
    });
    expect(url).toBe(symbolSrc);
  });

});
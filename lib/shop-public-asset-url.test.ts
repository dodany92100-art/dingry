import { afterEach, describe, expect, it, vi } from "vitest";
import { shopPublicAssetUrl } from "@/lib/shop-public-asset-url";

describe("shopPublicAssetUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("laisse les URL absolues inchangées", () => {
    expect(shopPublicAssetUrl("https://cdn.test/a.webp")).toBe("https://cdn.test/a.webp");
  });

  it("préfixe le host vitrine pour les chemins public/ sur CRM", () => {
    vi.stubEnv("DINGRY_CRM_HOST", "crm.dingry.com");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.dingry.com/");
    expect(
      shopPublicAssetUrl("/dingry-modal-lifestyle.jpg", { host: "crm.dingry.com" }),
    ).toBe("https://www.dingry.com/dingry-modal-lifestyle.jpg");
  });

  it("localhost : chemin relatif même si env vitrine", () => {
    vi.stubEnv("DINGRY_CRM_HOST", "crm.dingry.com");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.dingry.com/");
    expect(shopPublicAssetUrl("/dingry-modal-lifestyle.jpg", { host: "localhost" })).toBe(
      "/dingry-modal-lifestyle.jpg",
    );
    expect(
      shopPublicAssetUrl("https://www.dingry.com/dingry-modal-lifestyle.jpg", {
        host: "localhost",
      }),
    ).toBe("/dingry-modal-lifestyle.jpg");
  });

  it("sans env : chemin relatif (dev local)", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_DINGRY_SHOP_PREVIEW_URL", "");
    expect(shopPublicAssetUrl("/dingry-modal-lifestyle.jpg")).toBe("/dingry-modal-lifestyle.jpg");
  });
});
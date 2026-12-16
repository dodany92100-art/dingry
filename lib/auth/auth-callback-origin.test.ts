import { describe, expect, it, vi } from "vitest";
import { getAuthCallbackOrigin } from "@/lib/auth/auth-callback-origin";

describe("getAuthCallbackOrigin", () => {
  it("utilise l’origin courante (panier sessionStorage sur le même host)", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://dingry.com");
    vi.stubGlobal("window", {
      location: { origin: "https://www.dingry.com" },
    });
    expect(getAuthCallbackOrigin()).toBe("https://www.dingry.com");
  });
});
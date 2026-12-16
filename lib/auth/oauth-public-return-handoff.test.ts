import { beforeEach, describe, expect, it, vi } from "vitest";
import { DINGRY_AUTH_CALLBACK_NEXT_KEY } from "@/lib/alto-last-public-url";
import { oauthCodeHandoffPath, oauthCodeHandoffPathServer } from "@/lib/auth/oauth-public-return-handoff";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  });
});

describe("oauthCodeHandoffPath", () => {
  it("bascule ?code= sur / vers /auth/callback avec next stocké (checkout)", () => {
    sessionStorage.setItem(DINGRY_AUTH_CALLBACK_NEXT_KEY, "/checkout");
    const params = new URLSearchParams("code=pkce-abc&sb_flow_id=flow1");
    expect(oauthCodeHandoffPath("/", params)).toBe(
      "/auth/callback?code=pkce-abc&sb_flow_id=flow1&next=%2Fcheckout",
    );
  });

  it("serveur : ?code= sur / → callback avec cookie next", () => {
    expect(oauthCodeHandoffPathServer("/", new URLSearchParams("code=pkce-root"), "/checkout")).toBe(
      "/auth/callback?code=pkce-root&next=%2Fcheckout",
    );
  });

  it("sans next stocké : next relatif à la page d’atterrissage", () => {
    vi.stubEnv("DINGRY_PUBLIC_HOME", "teaser");
    vi.stubEnv("NEXT_PUBLIC_DINGRY_PUBLIC_HOME", "teaser");
    const params = new URLSearchParams("code=pkce-root");
    const handoff = oauthCodeHandoffPath("/", params);
    expect(handoff).toContain("/auth/callback?code=pkce-root");
    expect(handoff).toContain("next=");
  });
});
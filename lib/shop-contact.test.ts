import { describe, expect, it } from "vitest";
import { parseShopContactBody, shopContactIsHoneypot } from "@/lib/shop-contact-parse";

describe("parseShopContactBody", () => {
  const valid = {
    name: "Alex Dupont",
    email: "alex@example.com",
    topic: "commande",
    orderNumber: "DRY-12",
    message: "Bonjour, une question sur ma commande.",
    consent: true,
    website: "",
    photoBase64: "",
    photoFileName: "",
  };

  it("valide un corps complet", () => {
    const parsed = parseShopContactBody(valid);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.topic).toBe("commande");
    }
  });

  it("refuse sans consentement", () => {
    const parsed = parseShopContactBody({ ...valid, consent: false });
    expect(parsed.ok).toBe(false);
  });

  it("refuse un motif inconnu", () => {
    const parsed = parseShopContactBody({ ...valid, topic: "spam" });
    expect(parsed.ok).toBe(false);
  });

  it("honeypot rempli → corps vide accepté", () => {
    const parsed = parseShopContactBody({ ...valid, website: "spam" });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(shopContactIsHoneypot(parsed.data)).toBe(true);
    }
  });
});
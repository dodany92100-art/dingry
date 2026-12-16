import { describe, expect, it } from "vitest";
import { parseShopPartnershipBody, shopPartnershipIsHoneypot } from "@/lib/shop-partnership-parse";

describe("parseShopPartnershipBody", () => {
  const valid = {
    name: "Alex Dupont",
    role: "Directeur retail",
    email: "alex@boutique.fr",
    phone: "+33 6 12 34 56 78",
    companyName: "Boutique Lune",
    websiteOrSocial: "https://boutique-lune.fr",
    regions: "France, Belgique",
    siretVat: "12345678900012",
    activityType: "boutique_independante",
    storeCount: "1-5",
    brandsDistributed: "Marque A, Marque B",
    message: "Nous souhaitons distribuer DINGRY dans nos points de vente urbains.",
    consent: true,
    website: "",
  };

  it("valide un corps complet", () => {
    const parsed = parseShopPartnershipBody(valid);
    expect(parsed.ok).toBe(true);
  });

  it("refuse sans consentement", () => {
    const parsed = parseShopPartnershipBody({ ...valid, consent: false });
    expect(parsed.ok).toBe(false);
  });

  it("honeypot rempli", () => {
    const parsed = parseShopPartnershipBody({ ...valid, website: "spam" });
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(shopPartnershipIsHoneypot(parsed.data)).toBe(true);
    }
  });
});
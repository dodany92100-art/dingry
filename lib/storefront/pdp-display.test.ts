import { describe, expect, it } from "vitest";
import type { ShopProduct } from "@/lib/catalog";
import { productStoryForCatalogId } from "@/lib/dingry-product-copy";
import { PRODUCTS } from "@/lib/shop-data";
import {
  pdpLimitedEditionBadge,
  pdpCompositionText,
  pdpSecondaryDescription,
  pdpSubtitle,
  shouldShowPdpColorSwatches,
  showPdpFreeShippingReassurance,
  showPdpCustomButton,
} from "@/lib/storefront/pdp-display";

const base: ShopProduct = {
  id: 6,
  name: "Hoodie DINGRY Original",
  variant: "BLACK — RECTO",
  price: 80,
  image: "https://example.test/hoodie.jpg",
  description: "Description CRM.",
  category: "Hoodies",
  sizes: ["S", "M", "L", "XL"],
};

describe("pdpSubtitle", () => {
  it("ignore les segments vides", () => {
    const line = pdpSubtitle({ ...base, materials: "", sizeGuide: "", variant: "— RECTO" });
    expect(line).not.toContain(" / / ");
    expect(line.length).toBeGreaterThan(0);
  });

  it("joint couleur / sizeGuide / matière depuis le produit", () => {
    const text = pdpSubtitle({
      ...base,
      materials: "Coton 480 g/m²",
      sizeGuide: "Coupe oversize unisexe",
    });
    expect(text).toContain("Coupe oversize unisexe");
    expect(text).toContain("Coton 480 g/m²");
  });
});

describe("shouldShowPdpColorSwatches", () => {
  it("masque à un seul coloris", () => {
    expect(shouldShowPdpColorSwatches(1)).toBe(false);
    expect(shouldShowPdpColorSwatches(0)).toBe(false);
    expect(shouldShowPdpColorSwatches(2)).toBe(true);
  });
});

describe("showPdpFreeShippingReassurance", () => {
  it("masqué si seuil null ou invalide", () => {
    expect(showPdpFreeShippingReassurance(null)).toBe(false);
    expect(showPdpFreeShippingReassurance(0)).toBe(false);
    expect(showPdpFreeShippingReassurance(-10)).toBe(false);
  });

  it("affiché si seuil positif", () => {
    expect(showPdpFreeShippingReassurance(150)).toBe(true);
  });
});

describe("pdpLimitedEditionBadge", () => {
  it("conditionnel sur limitedEdition produit", () => {
    expect(pdpLimitedEditionBadge({ limitedEdition: "" })).toBeNull();
    expect(pdpLimitedEditionBadge({ limitedEdition: "  Édition limitée  " })).toBe("Édition limitée");
  });
});

describe("showPdpCustomButton", () => {
  it("affiche CUSTOM pour la fiche #24 et les tees atelier", () => {
    const teeBlanc = PRODUCTS.find((item) => item.id === 11);
    const teeNoir = PRODUCTS.find((item) => item.id === 21);
    const hoody = PRODUCTS.find((item) => item.id === 25);
    const crewneck = PRODUCTS.find((item) => item.category === "Crewnecks");
    expect(showPdpCustomButton({ id: 24, category: "T-shirt" })).toBe(true);
    expect(teeBlanc && showPdpCustomButton(teeBlanc)).toBe(true);
    expect(teeNoir && showPdpCustomButton(teeNoir)).toBe(true);
    expect(hoody && showPdpCustomButton(hoody)).toBe(true);
    expect(crewneck && showPdpCustomButton(crewneck)).toBe(false);
  });
});

describe("pdpSecondaryDescription", () => {
  it("expose le lead story quand la description CRM est plus courte", () => {
    const vert = PRODUCTS.find((item) => item.id === 7);
    expect(vert?.description).toContain("pensé pour la rue");
    expect(pdpSecondaryDescription(vert!)).toMatch(/Vert signature/i);
  });

  it("retombe sur la fabrication si le lead story est déjà la description courte", () => {
    const story = productStoryForCatalogId(9999);
    const copy = pdpSecondaryDescription({
      id: 9999,
      name: "TEST",
      variant: "RECTO",
      price: 10,
      image: "x",
      description: story.lead,
      category: "Test",
      materials: "Coton premium",
      fabrication: "Assemblage France",
    });
    expect(copy).toBe("Assemblage France");
  });
});

describe("pdpCompositionText", () => {
  it("expose les matières produit / ligne", () => {
    const grey = PRODUCTS.find((item) => item.id === 27);
    expect(grey).toBeDefined();
    const copy = pdpCompositionText(grey!, PRODUCTS);
    expect(copy).toMatch(/coton/i);
  });
});
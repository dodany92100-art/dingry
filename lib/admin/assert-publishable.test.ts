import { describe, expect, it } from "vitest";
import { assertPublishableProduct } from "@/lib/admin/assert-publishable";
import type { AdminProduct } from "@/lib/admin/types";
import { DRAFT_PRODUCT_PLACEHOLDER_IMAGE } from "@/lib/admin/types";

function draftProduct(overrides: Partial<AdminProduct> = {}): AdminProduct {
  return {
    id: "42",
    sku: "DGR-42",
    name: "TEST",
    variant: "NOIR",
    category: "Hoodies",
    brand: "DINGRY",
    collection: "Signature",
    price: 89,
    sizes: ["M"],
    stock: 3,
    publishStatus: "draft",
    colorDeclinations: [],
    description: "",
    fabrication: "",
    limitedEdition: "",
    materials: "",
    sizeGuide: "",
    printPlacement: "RECTO_ONLY",
    imageUrl: "https://cdn.example/a.webp",
    blobUrl: null,
    blobPathname: null,
    imageBackUrl: "",
    imageBackBlobUrl: null,
    imageBackBlobPathname: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    isPinned: false,
    displayOrder: 1,
    options: [],
    ...overrides,
  };
}

describe("assertPublishableProduct", () => {
  it("accepte un brouillon prêt pour la boutique", () => {
    expect(assertPublishableProduct(draftProduct())).toEqual({ ok: true });
  });

  it("refuse le placeholder brouillon", () => {
    const verdict = assertPublishableProduct(
      draftProduct({ imageUrl: DRAFT_PRODUCT_PLACEHOLDER_IMAGE }),
    );
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.reason).toMatch(/image/i);
  });

  it("refuse sans taille", () => {
    const verdict = assertPublishableProduct(draftProduct({ sizes: [] }));
    expect(verdict.ok).toBe(false);
  });
});
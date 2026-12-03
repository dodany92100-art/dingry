import { describe, expect, it } from "vitest";
import {
  CATALOG_BAR_TABS,
  filterByCategory,
  normalizeCatalogCategory,
  parseStorefrontCatalogFilter,
} from "@/lib/catalog-category";
import { normalizeProductCategory } from "@/lib/admin/types";
import { buildCatalogMenuSections, filterCatalogProducts, resolveShopCategory } from "@/lib/shop-catalog";
import type { ShopProduct } from "@/lib/catalog";

describe("catalog pants", () => {
  it("normalise Pant / Pantalon vers le slug pants", () => {
    expect(normalizeCatalogCategory("Pant")).toBe("pants");
    expect(normalizeCatalogCategory("Pantalons")).toBe("pants");
    expect(normalizeCatalogCategory("Pants")).toBe("pants");
  });

  it("normalise les fiches CRM Pant → Pants", () => {
    expect(normalizeProductCategory("Pant")).toBe("Pants");
    expect(normalizeProductCategory("Pantalon")).toBe("Pants");
  });

  it("resolveShopCategory mappe vers Pants", () => {
    expect(resolveShopCategory(99, "Pant")).toBe("Pants");
    expect(resolveShopCategory(99, "Pants")).toBe("Pants");
  });

  it("priorise la catégorie CRM sur l’id tee historique", () => {
    expect(resolveShopCategory(24, "Hoodies")).toBe("Hoodie");
    expect(resolveShopCategory(24, "T-shirts")).toBe("T-shirts");
  });

  it("affiche les familles vitrine sans onglets crop / jersey dédiés", () => {
    const sections = buildCatalogMenuSections([]);
    const pants = sections.find((s) => s.category === "pants");
    const crop = sections.find((s) => s.category === "crop-top");
    const jersey = sections.find((s) => s.category === "jersey");
    const tees = sections.find((s) => s.category === "t-shirts");
    expect(pants).toBeDefined();
    expect(tees).toBeDefined();
    expect(crop).toBeUndefined();
    expect(jersey).toBeUndefined();
    expect(pants?.products).toHaveLength(0);
    expect(tees?.products).toHaveLength(0);
    const barTabs = CATALOG_BAR_TABS as readonly string[];
    expect(barTabs.includes("crop-top")).toBe(false);
    expect(barTabs.includes("jersey")).toBe(false);
    expect(barTabs.includes("all-brands")).toBe(false);
    expect([...CATALOG_BAR_TABS]).toEqual([
      "all",
      "hoodies",
      "hoodie-zip",
      "t-shirts",
      "sweats",
      "pants",
      "caps",
    ]);
  });

  it("filtre T-shirts : tees + crop tops + jerseys sans onglets séparés", () => {
    const tee: ShopProduct = {
      id: 10,
      name: "TEE",
      variant: "BLANC",
      price: 35,
      image: "https://example.com/t.webp",
      description: "",
      category: "T-shirts",
    };
    const crop: ShopProduct = {
      id: 11,
      name: "CROP",
      variant: "NOIR",
      price: 45,
      image: "https://example.com/c.webp",
      description: "",
      category: "Crop tops",
    };
    const jersey: ShopProduct = {
      id: 203,
      name: "JERSEY",
      variant: "NOIR",
      price: 55,
      image: "https://example.com/j.webp",
      description: "",
      category: "Jerseys",
    };
    const hood = { ...tee, id: 12, category: "Hoodies" };
    const teesOnly = filterByCategory([tee, crop, jersey, hood], "t-shirts");
    expect(teesOnly.map((p) => p.id).sort()).toEqual([10, 11, 203]);
    expect(filterCatalogProducts([tee, crop, jersey], "t-shirts")).toHaveLength(3);
    expect(parseStorefrontCatalogFilter("crop-tops")).toBe("t-shirts");
    expect(parseStorefrontCatalogFilter("crop-top")).toBe("t-shirts");
    expect(parseStorefrontCatalogFilter("jersey")).toBe("t-shirts");
    expect(parseStorefrontCatalogFilter("jerseys")).toBe("t-shirts");
  });

  it("normalise Crop Top vers crop-top", () => {
    expect(normalizeCatalogCategory("Crop Top")).toBe("crop-top");
    expect(normalizeCatalogCategory("croptop")).toBe("crop-top");
    expect(normalizeProductCategory("Crop Top")).toBe("Crop tops");
  });

  it("classe un pantalon live dans le bloc Pants", () => {
    const product: ShopProduct = {
      id: 201,
      name: "CARGO",
      variant: "32",
      price: 129,
      image: "https://example.com/p.webp",
      description: "",
      category: "Pants",
    };
    const sections = buildCatalogMenuSections([product]);
    const pants = sections.find((s) => s.category === "pants");
    expect(pants?.products).toHaveLength(1);
    expect(pants?.products[0]?.id).toBe(201);
  });
});

import { describe, expect, it } from "vitest";
import {
  buildFormDataComplete,
  colorDeclinationsEqual,
  formStateMatchesBaseline,
  parseColorDeclinationsInput,
  productEditorFormFrom,
  sectionDirtyFlags,
  stockPatchForProductSave,
} from "@/lib/admin/product-editor-form";
import type { AdminProduct } from "@/lib/admin/types";

const sampleProduct = (overrides: Partial<AdminProduct> = {}): AdminProduct => ({
  id: "99",
  sku: "DGRY-TS-01",
  name: "Tee",
  variant: "Noir",
  colorDeclinations: ["Noir"],
  category: "T-shirts",
  brand: "DINGRY",
  collection: "Signature",
  price: 45,
  stock: 10,
  sizes: ["S", "M", "L"],
  description: "",
  fabrication: "",
  limitedEdition: "",
  materials: "",
  sizeGuide: "",
  printPlacement: "",
  imageUrl: "https://example.com/a.webp",
  blobUrl: null,
  blobPathname: null,
  imageBackUrl: "",
  imageBackBlobUrl: null,
  imageBackBlobPathname: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  publishStatus: "draft",
  displayOrder: 0,
  isPinned: false,
  ...overrides,
});

describe("product-editor-form", () => {
  it("formStateMatchesBaseline détecte un changement de prix", () => {
    const base = sampleProduct();
    const form = productEditorFormFrom(base);
    expect(formStateMatchesBaseline(form, base)).toBe(true);
    expect(formStateMatchesBaseline({ ...form, price: "46" }, base)).toBe(false);
  });

  it("sectionDirtyFlags marque stock (pas price) quand seul le stock change", () => {
    const form = productEditorFormFrom(sampleProduct());
    const baseline = productEditorFormFrom(sampleProduct());
    const flags = sectionDirtyFlags({ ...form, stock: "5" }, baseline, false);
    expect(flags.stock).toBe(true);
    expect(flags.price).toBe(false);
  });

  it("enregistrement fiche : prix seul sans stock ; écart +2 si 10→12", () => {
    const baseline = productEditorFormFrom(sampleProduct({ stock: 10 }));
    const priceOnly = { ...baseline, price: "46" };
    const dirtyPrice = sectionDirtyFlags(priceOnly, baseline, false);
    const fdPrice = buildFormDataComplete(
      priceOnly,
      null,
      null,
      "draft",
      undefined,
      undefined,
      undefined,
      stockPatchForProductSave("99", priceOnly, baseline, dirtyPrice),
    );
    expect(fdPrice.has("stock")).toBe(false);
    expect(fdPrice.has("stockDelta")).toBe(false);

    const stockChanged = { ...baseline, stock: "12" };
    const dirtyStock = sectionDirtyFlags(stockChanged, baseline, false);
    const fdStock = buildFormDataComplete(
      stockChanged,
      null,
      null,
      "draft",
      undefined,
      undefined,
      undefined,
      stockPatchForProductSave("99", stockChanged, baseline, dirtyStock),
    );
    expect(fdStock.get("stockDelta")).toBe("2");
    expect(fdStock.has("stock")).toBe(false);
  });

  it("parseColorDeclinationsInput déduplique sans sensibilité à la casse", () => {
    expect(parseColorDeclinationsInput("noir, Noir, bleu")).toEqual(["NOIR", "bleu"]);
    expect(colorDeclinationsEqual(["Noir"], ["noir"])).toBe(true);
  });

  it("buildFormDataComplete inclut SKU et story", () => {
    const form = productEditorFormFrom(sampleProduct());
    const fd = buildFormDataComplete(form, null, null, "draft");
    expect(fd.get("sku")).toBe("DGRY-TS-01");
    expect(fd.get("publishStatus")).toBe("draft");
    expect(fd.get("description")).toBe("");
  });
});

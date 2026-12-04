import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminProduct } from "@/lib/admin/types";
import { LEGACY_ABSOLUTE_STOCK_PATCH_ERROR, PATCH } from "./route";

const updateProduct = vi.hoisted(() => vi.fn());
const loadStoreReadOnly = vi.hoisted(() => vi.fn());

vi.mock("@/lib/admin/auth", () => ({
  requireAdmin: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/admin/store", () => ({
  loadStoreReadOnly: (...args: unknown[]) => loadStoreReadOnly(...args),
  updateProduct: (...args: unknown[]) => updateProduct(...args),
  removeProduct: vi.fn(),
  StoreConflictError: class StoreConflictError extends Error {},
  StoreUnavailableError: class StoreUnavailableError extends Error {},
  ProductStockAdjustError: class ProductStockAdjustError extends Error {},
  PublishValidationError: class PublishValidationError extends Error {},
}));

vi.mock("@/lib/revalidate-shop-catalog", () => ({
  revalidateShopCatalog: vi.fn(),
}));

function currentProduct(): AdminProduct {
  return {
    id: "42",
    sku: "DGRY-TS-01",
    name: "Tee",
    variant: "Noir",
    colorDeclinations: ["Noir"],
    category: "T-shirts",
    brand: "DINGRY",
    collection: "Signature",
    price: 50,
    stock: 10,
    sizes: ["M"],
    description: "",
    fabrication: "",
    limitedEdition: "",
    materials: "",
    sizeGuide: "",
    printPlacement: "",
    imageUrl: "https://example.test/a.webp",
    blobUrl: null,
    blobPathname: null,
    imageBackUrl: "",
    imageBackBlobUrl: null,
    imageBackBlobPathname: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    publishStatus: "draft",
    displayOrder: 0,
    isPinned: false,
  };
}

describe("PATCH /api/admin/products/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const product = currentProduct();
    loadStoreReadOnly.mockResolvedValue({ products: [product] });
    updateProduct.mockImplementation(async (_id, fields) => ({
      ...product,
      ...fields,
      stock: fields.stock ?? product.stock,
    }));
  });

  it("refuse stock absolu JSON — 400 et updateProduct non appelé", async () => {
    const response = await PATCH(
      new Request("http://localhost/api/admin/products/42", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: 12 }),
      }),
      { params: Promise.resolve({ id: "42" }) },
    );

    expect(response.status).toBe(400);
    const body = (await response.json()) as { error?: string };
    expect(body.error).toBe(LEGACY_ABSOLUTE_STOCK_PATCH_ERROR);
    expect(updateProduct).not.toHaveBeenCalled();
  });

  it("applique stockDelta seul", async () => {
    const response = await PATCH(
      new Request("http://localhost/api/admin/products/42", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockDelta: 2 }),
      }),
      { params: Promise.resolve({ id: "42" }) },
    );

    expect(response.status).toBe(200);
    expect(updateProduct).toHaveBeenCalledWith("42", {
      stockDelta: 2,
      strictStockDelta: true,
    });
  });

  it("prix seul — stock inchangé côté patch", async () => {
    const response = await PATCH(
      new Request("http://localhost/api/admin/products/42", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: 55 }),
      }),
      { params: Promise.resolve({ id: "42" }) },
    );

    expect(response.status).toBe(200);
    expect(updateProduct).toHaveBeenCalledWith(
      "42",
      expect.not.objectContaining({ stock: expect.anything(), stockDelta: expect.anything() }),
    );
  });

  it("refuse stock absolu multipart — 400", async () => {
    const formData = new FormData();
    formData.set("stock", "12");
    formData.set("price", "50");

    const response = await PATCH(
      new Request("http://localhost/api/admin/products/42", {
        method: "PATCH",
        body: formData,
      }),
      { params: Promise.resolve({ id: "42" }) },
    );

    expect(response.status).toBe(400);
    expect(updateProduct).not.toHaveBeenCalled();
  });
});
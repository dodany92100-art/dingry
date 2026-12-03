import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminProduct } from "@/lib/admin/types";
import {
  ProductStockAdjustError,
  applyAdminStockBatch,
  stockDeltaRowApply,
  updateProduct,
} from "@/lib/admin/store";

const adjustStock = vi.hoisted(() => vi.fn());
const writeStockQuantity = vi.hoisted(() => vi.fn());
const readStockBatchMarker = vi.hoisted(() => vi.fn());
const claimStockBatch = vi.hoisted(() => vi.fn());
const completeStockBatch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/supabase/server", () => ({
  isSupabaseStoreEnabled: () => true,
  supabaseAdmin: vi.fn(),
}));

vi.mock("@/lib/supabase/admin-products", () => ({
  getSupabaseProduct: vi.fn(async (id: string) => product(id, 9)),
  upsertSupabaseProduct: vi.fn(async (p: AdminProduct) => p),
}));

vi.mock("@/lib/stock", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/stock")>();
  return {
    ...actual,
    adjustStock: (...args: unknown[]) => adjustStock(...args),
    writeStockQuantity: (...args: unknown[]) => writeStockQuantity(...args),
    readStockBatchMarker: (...args: unknown[]) => readStockBatchMarker(...args),
    claimStockBatch: (...args: unknown[]) => claimStockBatch(...args),
    completeStockBatch: (...args: unknown[]) => completeStockBatch(...args),
    readStockQuantity: vi.fn().mockResolvedValue(8),
    seedStockIfMissing: vi.fn(),
  };
});

function product(id: string, stock: number): AdminProduct {
  return {
    id,
    sku: `SKU-${id}`,
    name: "Test",
    variant: "",
    description: "",
    fabrication: "",
    limitedEdition: "",
    materials: "",
    sizeGuide: "",
    printPlacement: "",
    category: "T-shirts",
    brand: "DINGRY",
    collection: "Signature",
    price: 50,
    sizes: ["M"],
    stock,
    publishStatus: "live",
    colorDeclinations: [],
    imageUrl: "https://example.test/a.webp",
    blobUrl: null,
    blobPathname: null,
    imageBackUrl: "",
    imageBackBlobUrl: null,
    imageBackBlobPathname: null,
    createdAt: new Date().toISOString(),
    isPinned: false,
    displayOrder: 0,
  };
}

describe("applyAdminStockBatch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    readStockBatchMarker.mockResolvedValue(null);
    claimStockBatch.mockResolvedValue(true);
    completeStockBatch.mockResolvedValue(undefined);
    vi.spyOn(stockDeltaRowApply, "apply").mockImplementation(
      async (id: string, stockDelta: number) => product(String(id), 8 + stockDelta),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("écart +1 sur Redis 8 → stock enregistré 9", async () => {
    const result = await applyAdminStockBatch("batch-scenario-plus-one", [
      { id: "42", stockDelta: 1 },
    ]);

    expect(result.duplicate).toBe(false);
    expect(stockDeltaRowApply.apply).toHaveBeenCalledWith("42", 1);
    expect(result.products[0]?.stock).toBe(9);
    expect(completeStockBatch).toHaveBeenCalledOnce();
  });

  it("même batchId : une seule application", async () => {
    await applyAdminStockBatch("batch-idempotent", [{ id: "42", stockDelta: 1 }]);

    readStockBatchMarker.mockResolvedValueOnce({
      productIds: ["42"],
      stocks: { "42": 9 },
      failed: [],
    });

    const second = await applyAdminStockBatch("batch-idempotent", [{ id: "42", stockDelta: 1 }]);
    expect(second.duplicate).toBe(true);
    expect(stockDeltaRowApply.apply).toHaveBeenCalledTimes(1);
  });

  it("refuse une ligne négative et applique les autres", async () => {
    vi.spyOn(stockDeltaRowApply, "apply")
      .mockImplementationOnce(async () => {
        throw new ProductStockAdjustError("Le stock ne peut pas être négatif.", "negative");
      })
      .mockImplementationOnce(async (id: string, stockDelta: number) =>
        product(String(id), 8 + stockDelta),
      );

    const result = await applyAdminStockBatch("batch-partial", [
      { id: "42", stockDelta: -50 },
      { id: "99", stockDelta: 1 },
    ]);

    expect(result.products).toHaveLength(1);
    expect(result.failed[0]?.id).toBe("42");
    expect(stockDeltaRowApply.apply).toHaveBeenCalledTimes(2);
  });
});

describe("updateProduct strictStockDelta", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    writeStockQuantity.mockResolvedValue(true);
  });

  it("n'appelle pas writeStockQuantity quand adjustStock échoue (missing)", async () => {
    adjustStock.mockResolvedValueOnce({
      ok: false,
      error: "Stock non initialisé.",
      code: "missing",
    });

    await expect(
      updateProduct("42", { stockDelta: 1, strictStockDelta: true }),
    ).rejects.toBeInstanceOf(ProductStockAdjustError);

    expect(writeStockQuantity).not.toHaveBeenCalled();
  });
});
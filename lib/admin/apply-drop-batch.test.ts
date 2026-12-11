import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminStore } from "@/lib/admin/types";
import { DRAFT_PRODUCT_PLACEHOLDER_IMAGE } from "@/lib/admin/types";
import { createSeededStore } from "@/lib/admin/seed";

const readMock = vi.hoisted(() => vi.fn());
const writeMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/ratelimit", () => ({
  getSharedRedis: () => null,
}));

vi.mock("@/lib/admin/store-snapshot-file", () => ({
  readFileStoreSnapshot: (...args: unknown[]) => readMock(...args),
  writeFileStoreSnapshot: (...args: unknown[]) => writeMock(...args),
  adminStoreSnapshotPath: () => "/tmp/dingry-drop-batch-test.json",
  revisionFromDiskText: (text: string) => text,
}));

function snapshotWithProducts(products: AdminStore["products"], etag = "etag-1") {
  const store = createSeededStore();
  store.products = products;
  return { store, etag };
}

describe("applyAdminDropBatch", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    writeMock.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    readMock.mockReset();
    writeMock.mockReset();
  });

  it("publie les brouillons marqués published dans le lot", async () => {
    const template = createSeededStore().products[0];
    if (!template) throw new Error("seed product manquant");
    const publishable: AdminStore["products"][number] = {
      ...template,
      id: "901",
      sku: "DGR-901",
      publishStatus: "draft",
      imageUrl: "https://cdn.example/ok.webp",
      displayOrder: 0,
    };
    const blocked: AdminStore["products"][number] = {
      ...publishable,
      id: "902",
      sku: "DGR-902",
      imageUrl: DRAFT_PRODUCT_PLACEHOLDER_IMAGE,
      displayOrder: 1,
    };
    readMock.mockResolvedValue(snapshotWithProducts([publishable, blocked]));

    const { applyAdminDropBatch } = await import("@/lib/admin/store");
    const result = await applyAdminDropBatch([
      { id: "901", displayOrder: 0, status: "published" },
      { id: "902", displayOrder: 1, status: "published" },
    ]);

    expect(result).not.toBeNull();
    expect(result?.publishedIds).toEqual(["901"]);
    expect(result?.skipped).toEqual([{ id: "902", reason: "Image WebP requise." }]);
    expect(result?.products.find((p) => p.id === "901")?.publishStatus).toBe("live");
    expect(writeMock).toHaveBeenCalled();
  });
});
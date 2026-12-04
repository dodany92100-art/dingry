import { beforeEach, describe, expect, it, vi } from "vitest";

const redisStore = vi.hoisted(() => new Map<string, string>());

vi.mock("@/lib/ratelimit", () => ({
  getSharedRedis: () => ({
    get: async (key: string) => redisStore.get(key) ?? null,
    set: async (key: string, value: string, opts?: { nx?: boolean; ex?: number }) => {
      if (opts?.nx && redisStore.has(key)) return null;
      redisStore.set(key, value);
      return "OK";
    },
  }),
}));

describe("stock batch idempotence markers", () => {
  beforeEach(() => {
    redisStore.clear();
  });

  it("deux lots successifs : marqueurs distincts", async () => {
    const {
      claimStockBatch,
      completeStockBatch,
      readStockBatchMarker,
    } = await import("@/lib/stock");

    expect(await claimStockBatch("batch-a")).toBe(true);
    await completeStockBatch("batch-a", {
      productIds: ["1"],
      stocks: { "1": 9 },
      failed: [],
    });

    expect(await readStockBatchMarker("batch-a")).toMatchObject({
      productIds: ["1"],
      stocks: { "1": 9 },
    });

    expect(await claimStockBatch("batch-b")).toBe(true);
    await completeStockBatch("batch-b", {
      productIds: ["2"],
      stocks: { "2": 12 },
      failed: [],
    });

    expect(await readStockBatchMarker("batch-b")).toMatchObject({
      stocks: { "2": 12 },
    });
  });
});
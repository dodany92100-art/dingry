import { beforeEach, describe, expect, it, vi } from "vitest";

const redisStore = vi.hoisted(() => new Map<string, string>());

function simulateBatchLineEval(keys: string[], args: string[]): number | [number, string | number] {
  const lineKey = keys[0]!;
  const stockKey = keys[1]!;
  const delta = Number(args[0]);
  const ttl = Number(args[1]);
  if (!Number.isFinite(delta) || !Number.isFinite(ttl)) return -1;

  const existing = redisStore.get(lineKey);
  if (existing?.startsWith("ok:") || existing?.startsWith("fail:")) {
    return [2, existing];
  }
  if (existing?.startsWith("lock:")) {
    const lockedDelta = Number(existing.split(":")[1]);
    const lockedBefore = Number(existing.split(":")[2]);
    const cur = Number(redisStore.get(stockKey));
    if (lockedDelta === delta && Number.isFinite(lockedBefore) && Number.isFinite(cur)) {
      if (cur === lockedBefore + delta) {
        const marker = `ok:${cur}`;
        redisStore.set(lineKey, marker);
        return [2, marker];
      }
      if (cur === lockedBefore) {
        const n = cur + delta;
        if (n < 0) {
          redisStore.set(lineKey, "fail:negative");
          return -2;
        }
        redisStore.set(stockKey, String(n));
        redisStore.set(lineKey, `ok:${n}`);
        return [1, n];
      }
    }
  }

  const before = Number(redisStore.get(stockKey));
  if (!Number.isFinite(before)) return -1;
  if (before + delta < 0) {
    redisStore.set(lineKey, "fail:negative");
    return -2;
  }
  if (redisStore.has(lineKey)) {
    const again = redisStore.get(lineKey);
    if (again) return [2, again];
    return -1;
  }
  redisStore.set(lineKey, `lock:${delta}:${before}`);
  const after = before + delta;
  redisStore.set(stockKey, String(after));
  redisStore.set(lineKey, `ok:${after}`);
  return [1, after];
}

vi.mock("@/lib/ratelimit", () => ({
  getSharedRedis: () => ({
    get: async (key: string) => redisStore.get(key) ?? null,
    set: async (key: string, value: string, opts?: { nx?: boolean; ex?: number }) => {
      if (opts?.nx && redisStore.has(key)) return null;
      redisStore.set(key, value);
      return "OK";
    },
    eval: async (_script: string, keys: string[], args: string[]) =>
      simulateBatchLineEval(keys, args),
  }),
}));

describe("adjustStockBatchLine", () => {
  beforeEach(() => {
    redisStore.clear();
    redisStore.set("dingry:stock:7", "10");
  });

  it("renvoi même ligne : pas de double INCRBY", async () => {
    const { adjustStockBatchLine } = await import("@/lib/stock");

    const first = await adjustStockBatchLine("b1", "7", 7, 1);
    expect(first).toMatchObject({ ok: true, quantity: 11, cached: false });

    const second = await adjustStockBatchLine("b1", "7", 7, 1);
    expect(second).toMatchObject({ ok: true, quantity: 11, cached: true });
    expect(redisStore.get("dingry:stock:7")).toBe("11");
  });
});
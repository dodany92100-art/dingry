import { describe, expect, it } from "vitest";
import { buildStockBatchDeltas, hasUnsyncedStock } from "@/lib/admin/stock-autosave-build";

describe("buildStockBatchDeltas", () => {
  it("expose les écarts cumulés sans cible absolue", () => {
    expect(buildStockBatchDeltas({ "12": 2, "34": -1 })).toEqual([
      { id: "12", stockDelta: 2 },
      { id: "34", stockDelta: -1 },
    ]);
  });

  it("ignore delta nul", () => {
    expect(buildStockBatchDeltas({ "12": 0 })).toEqual([]);
    expect(hasUnsyncedStock({ "12": 0 })).toBe(false);
  });

  it("refuse les écarts hors borne", () => {
    expect(buildStockBatchDeltas({ "12": 10_000 })).toEqual([]);
    expect(buildStockBatchDeltas({ "12": -10_000 })).toEqual([]);
  });
});
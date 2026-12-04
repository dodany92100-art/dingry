import type { StockPendingChanges } from "@/lib/admin/stock-autosave-types";

export type StockBatchDeltaRow = { id: string; stockDelta: number };

/** Écarts cumulés depuis la baseline admin (pas de cible absolue). */
export function buildStockBatchDeltas(pendingChanges: StockPendingChanges): StockBatchDeltaRow[] {
  const updates: StockBatchDeltaRow[] = [];
  for (const [id, delta] of Object.entries(pendingChanges)) {
    if (!Number.isInteger(delta) || delta === 0) continue;
    if (delta < -9999 || delta > 9999) continue;
    updates.push({ id, stockDelta: delta });
  }
  return updates;
}

export function hasUnsyncedStock(pendingChanges: StockPendingChanges): boolean {
  return buildStockBatchDeltas(pendingChanges).length > 0;
}

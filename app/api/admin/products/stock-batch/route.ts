import { revalidateShopCatalog } from "@/lib/revalidate-shop-catalog";
import { requireAdmin } from "@/lib/admin/auth";
import type { StockBatchDeltaRow } from "@/lib/admin/stock-autosave-build";
import {
  ProductStockAdjustError,
  StoreConflictError,
  StoreUnavailableError,
  applyAdminStockBatch,
} from "@/lib/admin/store";
import { jsonNoStore } from "@/lib/http";

export const runtime = "nodejs";

type StockBatchBody = { batchId: string; updates: StockBatchDeltaRow[] };

function parseBatchBody(body: unknown): StockBatchBody | { error: string } {
  if (!body || typeof body !== "object") return { error: "Corps JSON invalide." };
  const record = body as Record<string, unknown>;
  const batchId = String(record.batchId ?? "").trim();
  if (batchId.length < 8 || batchId.length > 80) {
    return { error: "Identifiant de lot invalide." };
  }
  const raw = record.updates;
  if (!Array.isArray(raw) || raw.length === 0) return { error: "Aucune modification de stock." };
  if (raw.length > 200) return { error: "Trop de lignes (200 max)." };
  const updates: StockBatchDeltaRow[] = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") return { error: "Ligne de stock invalide." };
    const id = String((row as { id?: unknown }).id ?? "").trim();
    const stockDelta = (row as { stockDelta?: unknown }).stockDelta;
    if (!id) return { error: "Identifiant produit manquant." };
    if (!Number.isInteger(stockDelta) || (stockDelta as number) < -9999 || (stockDelta as number) > 9999) {
      return { error: `Écart invalide pour ${id}.` };
    }
    if (stockDelta === 0) continue;
    updates.push({ id, stockDelta: stockDelta as number });
  }
  if (updates.length === 0) return { error: "Aucune modification de stock." };
  return { batchId, updates };
}

/** @internal tests Vitest */
export function parseStockBatchRequest(body: unknown): StockBatchBody | { error: string } {
  return parseBatchBody(body);
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonNoStore({ error: "Corps JSON invalide." }, { status: 400 });
  }

  const parsed = parseBatchBody(body);
  if ("error" in parsed) {
    return jsonNoStore({ error: parsed.error }, { status: 400 });
  }

  try {
    const result = await applyAdminStockBatch(parsed.batchId, parsed.updates);

    if (
      !result.duplicate &&
      result.products.length === 0 &&
      result.failed.length === parsed.updates.length
    ) {
      const onlyInProgress = result.failed.every((row) =>
        row.reason.includes("en cours") || row.reason.includes("réserver"),
      );
      if (onlyInProgress) {
        return jsonNoStore(
          { error: "Lot en cours ou indisponible. Réessayez.", failed: result.failed },
          { status: 503 },
        );
      }
    }

    if (!result.duplicate && result.products.length > 0) {
      revalidateShopCatalog();
    }

    if (result.products.length === 0 && result.failed.length > 0 && !result.duplicate) {
      return jsonNoStore({
        error: "Aucun stock enregistré.",
        failed: result.failed,
      }, { status: 409 });
    }

    return jsonNoStore({
      products: result.products,
      failed: result.failed,
      duplicate: result.duplicate,
    });
  } catch (error) {
    if (error instanceof StoreConflictError) {
      return jsonNoStore({ error: "Conflit d'enregistrement. Réessayez." }, { status: 409 });
    }
    if (error instanceof StoreUnavailableError) {
      return jsonNoStore({ error: "Stockage indisponible." }, { status: 503 });
    }
    if (error instanceof ProductStockAdjustError) {
      return jsonNoStore({ error: error.message }, { status: 409 });
    }
    return jsonNoStore({ error: "Enregistrement du stock impossible." }, { status: 500 });
  }
}
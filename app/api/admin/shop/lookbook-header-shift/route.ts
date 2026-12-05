import { requireAdmin } from "@/lib/admin/auth";
import { jsonNoStore } from "@/lib/http";
import {
  normalizeLookbookHeaderShift,
  type LookbookHeaderShift,
} from "@/lib/lookbook-header-shift";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { writeLookbookHeaderShift } from "@/lib/supabase/lookbook-header-shift-store";

export const runtime = "nodejs";

function isShiftNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  if (!isSupabaseStoreEnabled()) {
    return jsonNoStore({ error: "Enregistrement indisponible." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonNoStore({ error: "Corps invalide." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Partial<LookbookHeaderShift>) : {};
  if (
    !isShiftNumber(record.eyebrow) ||
    !isShiftNumber(record.logo) ||
    !isShiftNumber(record.subtitle)
  ) {
    return jsonNoStore({ error: "Décalage invalide." }, { status: 400 });
  }

  try {
    const saved = await writeLookbookHeaderShift(normalizeLookbookHeaderShift(record));
    return jsonNoStore(saved);
  } catch {
    return jsonNoStore({ error: "Enregistrement impossible." }, { status: 500 });
  }
}
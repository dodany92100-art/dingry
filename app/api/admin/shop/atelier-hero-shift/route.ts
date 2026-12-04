import { requireAdmin } from "@/lib/admin/auth";
import { jsonNoStore } from "@/lib/http";
import {
  normalizeAtelierHeroHarborShift,
  type AtelierHeroHarborShift,
} from "@/lib/atelier-hero-harbor-shift";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { writeAtelierHeroHarborShift } from "@/lib/supabase/atelier-hero-harbor-shift-store";

export const runtime = "nodejs";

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

  const record = body && typeof body === "object" ? (body as Partial<AtelierHeroHarborShift>) : null;
  if (!record) {
    return jsonNoStore({ error: "Corps invalide." }, { status: 400 });
  }

  try {
    const saved = await writeAtelierHeroHarborShift(normalizeAtelierHeroHarborShift(record));
    return jsonNoStore(saved);
  } catch {
    return jsonNoStore({ error: "Enregistrement impossible." }, { status: 500 });
  }
}
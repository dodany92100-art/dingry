import { requireAdmin } from "@/lib/admin/auth";
import { normalizeEditorialHeadTuneShiftXMap } from "@/lib/editorial-heritage-head-tune-shift-x";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { writeEditorialHeadTuneShiftX } from "@/lib/supabase/editorial-heritage-head-tune-shift-x-store";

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

  const map = normalizeEditorialHeadTuneShiftXMap(body);
  try {
    const saved = await writeEditorialHeadTuneShiftX(map);
    return jsonNoStore(saved);
  } catch {
    return jsonNoStore({ error: "Enregistrement impossible." }, { status: 500 });
  }
}
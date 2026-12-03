import { requireAdmin } from "@/lib/admin/auth";
import { normalizeFymaMediaScalePercent } from "@/lib/editorial-fyma-media-scale";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { writeFymaMediaScalePercent } from "@/lib/supabase/editorial-fyma-media-scale-store";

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

  const scalePercent = normalizeFymaMediaScalePercent(body);
  try {
    const saved = await writeFymaMediaScalePercent(scalePercent);
    return jsonNoStore({ fymaMediaScalePercent: saved });
  } catch {
    return jsonNoStore({ error: "Enregistrement impossible." }, { status: 500 });
  }
}
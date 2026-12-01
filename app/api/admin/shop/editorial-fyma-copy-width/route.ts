import { requireAdmin } from "@/lib/admin/auth";
import { normalizeFymaCopyWidthPercent } from "@/lib/editorial-fyma-copy-width";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { writeFymaCopyWidthPercent } from "@/lib/supabase/editorial-fyma-copy-width-store";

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

  const widthPercent = normalizeFymaCopyWidthPercent(body);
  try {
    const saved = await writeFymaCopyWidthPercent(widthPercent);
    return jsonNoStore({ fymaCopyWidthPercent: saved });
  } catch {
    return jsonNoStore({ error: "Enregistrement impossible." }, { status: 500 });
  }
}
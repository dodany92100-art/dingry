import { requireAdmin } from "@/lib/admin/auth";
import { normalizeRtsTriptychBlockShifts } from "@/lib/editorial-rts-triptych-center-shift";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { writeRtsTriptychBlockShifts } from "@/lib/supabase/editorial-rts-triptych-center-shift-store";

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

  const shifts = normalizeRtsTriptychBlockShifts(body);
  try {
    const saved = await writeRtsTriptychBlockShifts(shifts);
    return jsonNoStore({ rtsTriptychBlockShifts: saved });
  } catch {
    return jsonNoStore({ error: "Enregistrement impossible." }, { status: 500 });
  }
}
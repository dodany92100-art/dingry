import {
  DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS,
  normalizeRtsTriptychBlockShifts,
} from "@/lib/editorial-rts-triptych-center-shift";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readRtsTriptychBlockShifts } from "@/lib/supabase/editorial-rts-triptych-center-shift-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) {
    return jsonNoStore({ rtsTriptychBlockShifts: DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS });
  }
  try {
    const rtsTriptychBlockShifts = await readRtsTriptychBlockShifts();
    return jsonNoStore({ rtsTriptychBlockShifts });
  } catch {
    return jsonNoStore({ rtsTriptychBlockShifts: DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS });
  }
}
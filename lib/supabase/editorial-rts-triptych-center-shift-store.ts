import "server-only";

import {
  DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS,
  normalizeRtsTriptychBlockShifts,
  RTS_TRIPTYCH_SHIFT_LAYOUT_VERSION,
  type RtsTriptychBlockShifts,
} from "@/lib/editorial-rts-triptych-center-shift";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const RTS_TRIPTYCH_CENTER_SHIFT_KEY = "editorial_rts_triptych_center_shift";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readRtsTriptychBlockShifts(): Promise<RtsTriptychBlockShifts> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", RTS_TRIPTYCH_CENTER_SHIFT_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS;
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS;

  try {
    return normalizeRtsTriptychBlockShifts(JSON.parse(row.payload) as unknown);
  } catch {
    return DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS;
  }
}

/** @deprecated Alias lecture — retourne les 4 blocs. */
export async function readRtsTriptychCenterShiftPx(): Promise<RtsTriptychBlockShifts> {
  return readRtsTriptychBlockShifts();
}

export async function writeRtsTriptychBlockShifts(shifts: RtsTriptychBlockShifts): Promise<RtsTriptychBlockShifts> {
  const next = normalizeRtsTriptychBlockShifts(shifts);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: RTS_TRIPTYCH_CENTER_SHIFT_KEY,
      payload: JSON.stringify({
        layoutVersion: RTS_TRIPTYCH_SHIFT_LAYOUT_VERSION,
        rtsTriptychBlockShifts: next,
      }),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );
  if (error) throw new Error(error.message);
  return next;
}
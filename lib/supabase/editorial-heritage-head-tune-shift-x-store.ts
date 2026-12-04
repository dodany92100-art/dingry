import "server-only";

import {
  DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP,
  normalizeEditorialHeadTuneShiftXMap,
  type EditorialHeadTuneShiftXMap,
} from "@/lib/editorial-heritage-head-tune-shift-x";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const EDITORIAL_HEAD_TUNE_SHIFT_X_KEY = "editorial_heritage_head_tune_shift_x";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readEditorialHeadTuneShiftX(): Promise<EditorialHeadTuneShiftXMap> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", EDITORIAL_HEAD_TUNE_SHIFT_X_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP;
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP;

  try {
    return normalizeEditorialHeadTuneShiftXMap(JSON.parse(row.payload) as unknown);
  } catch {
    return DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP;
  }
}

export async function writeEditorialHeadTuneShiftX(
  map: EditorialHeadTuneShiftXMap,
): Promise<EditorialHeadTuneShiftXMap> {
  const next = normalizeEditorialHeadTuneShiftXMap(map);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: EDITORIAL_HEAD_TUNE_SHIFT_X_KEY,
      payload: JSON.stringify(next),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );
  if (error) throw new Error(error.message);
  return next;
}
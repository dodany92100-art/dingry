import "server-only";

import {
  normalizeAtelierEditorialBlockShift,
  type AtelierEditorialBlockShift,
} from "@/lib/atelier-editorial-block-shift";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const ATELIER_EDITORIAL_BLOCK_SHIFT_KEY = "atelier_editorial_block_shift";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readAtelierEditorialBlockShift(): Promise<AtelierEditorialBlockShift> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", ATELIER_EDITORIAL_BLOCK_SHIFT_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return normalizeAtelierEditorialBlockShift({});
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return normalizeAtelierEditorialBlockShift({});

  try {
    const parsed = JSON.parse(row.payload) as Partial<AtelierEditorialBlockShift>;
    return normalizeAtelierEditorialBlockShift(parsed);
  } catch {
    return normalizeAtelierEditorialBlockShift({});
  }
}

export async function writeAtelierEditorialBlockShift(
  shift: AtelierEditorialBlockShift,
): Promise<AtelierEditorialBlockShift> {
  const next = normalizeAtelierEditorialBlockShift(shift);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: ATELIER_EDITORIAL_BLOCK_SHIFT_KEY,
      payload: JSON.stringify(next),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );

  if (error) throw new Error(error.message);
  return next;
}
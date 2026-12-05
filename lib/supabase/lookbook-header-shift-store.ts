import "server-only";

import {
  normalizeLookbookHeaderShift,
  type LookbookHeaderShift,
} from "@/lib/lookbook-header-shift";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const LOOKBOOK_HEADER_SHIFT_KEY = "lookbook_header_shift";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readLookbookHeaderShift(): Promise<LookbookHeaderShift> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", LOOKBOOK_HEADER_SHIFT_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return normalizeLookbookHeaderShift({});
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return normalizeLookbookHeaderShift({});

  try {
    const parsed = JSON.parse(row.payload) as Partial<LookbookHeaderShift>;
    return normalizeLookbookHeaderShift(parsed);
  } catch {
    return normalizeLookbookHeaderShift({});
  }
}

export async function writeLookbookHeaderShift(shift: LookbookHeaderShift): Promise<LookbookHeaderShift> {
  const next = normalizeLookbookHeaderShift(shift);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: LOOKBOOK_HEADER_SHIFT_KEY,
      payload: JSON.stringify(next),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );

  if (error) throw new Error(error.message);
  return next;
}
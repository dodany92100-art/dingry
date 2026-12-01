import "server-only";

import {
  DEFAULT_FYMA_COPY_WIDTH_PERCENT,
  normalizeFymaCopyWidthPercent,
} from "@/lib/editorial-fyma-copy-width";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const FYMA_COPY_WIDTH_KEY = "editorial_fyma_copy_width";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readFymaCopyWidthPercent(): Promise<number> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", FYMA_COPY_WIDTH_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return DEFAULT_FYMA_COPY_WIDTH_PERCENT;
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return DEFAULT_FYMA_COPY_WIDTH_PERCENT;

  try {
    return normalizeFymaCopyWidthPercent(JSON.parse(row.payload) as unknown);
  } catch {
    return DEFAULT_FYMA_COPY_WIDTH_PERCENT;
  }
}

export async function writeFymaCopyWidthPercent(widthPercent: number): Promise<number> {
  const next = normalizeFymaCopyWidthPercent(widthPercent);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: FYMA_COPY_WIDTH_KEY,
      payload: JSON.stringify({ fymaCopyWidthPercent: next }),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );
  if (error) throw new Error(error.message);
  return next;
}
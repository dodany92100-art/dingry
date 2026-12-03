import "server-only";

import {
  DEFAULT_FYMA_MEDIA_SCALE_PERCENT,
  normalizeFymaMediaScalePercent,
} from "@/lib/editorial-fyma-media-scale";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const FYMA_MEDIA_SCALE_KEY = "editorial_fyma_media_scale";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readFymaMediaScalePercent(): Promise<number> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", FYMA_MEDIA_SCALE_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return DEFAULT_FYMA_MEDIA_SCALE_PERCENT;
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return DEFAULT_FYMA_MEDIA_SCALE_PERCENT;

  try {
    return normalizeFymaMediaScalePercent(JSON.parse(row.payload) as unknown);
  } catch {
    return DEFAULT_FYMA_MEDIA_SCALE_PERCENT;
  }
}

export async function writeFymaMediaScalePercent(scalePercent: number): Promise<number> {
  const next = normalizeFymaMediaScalePercent(scalePercent);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: FYMA_MEDIA_SCALE_KEY,
      payload: JSON.stringify({ fymaMediaScalePercent: next }),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );
  if (error) throw new Error(error.message);
  return next;
}
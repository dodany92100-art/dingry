import "server-only";

import {
  DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP,
  normalizeEditorialHeadLogoScaleMap,
  type EditorialHeadLogoScaleMap,
} from "@/lib/editorial-heritage-head-logo-scale";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isPrivateConfigTableMissing } from "@/lib/supabase/atelier-custom-store";

const EDITORIAL_HEAD_LOGO_SCALE_KEY = "editorial_heritage_head_logo_scale";

type PrivateConfigRow = {
  payload: string;
  is_active: boolean;
};

export async function readEditorialHeadLogoScale(): Promise<EditorialHeadLogoScaleMap> {
  const { data, error } = await supabaseAdmin()
    .from("shop_private_config")
    .select("payload, is_active")
    .eq("key", EDITORIAL_HEAD_LOGO_SCALE_KEY)
    .maybeSingle();

  if (error) {
    if (isPrivateConfigTableMissing(error)) return DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP;
    throw new Error(error.message);
  }

  const row = data as PrivateConfigRow | null;
  if (!row?.is_active || !row.payload.trim()) return DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP;

  try {
    return normalizeEditorialHeadLogoScaleMap(JSON.parse(row.payload) as unknown);
  } catch {
    return DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP;
  }
}

export async function writeEditorialHeadLogoScale(
  scale: EditorialHeadLogoScaleMap,
): Promise<EditorialHeadLogoScaleMap> {
  const next = normalizeEditorialHeadLogoScaleMap(scale);
  const { error } = await supabaseAdmin().from("shop_private_config").upsert(
    {
      key: EDITORIAL_HEAD_LOGO_SCALE_KEY,
      payload: JSON.stringify(next),
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );
  if (error) throw new Error(error.message);
  return next;
}
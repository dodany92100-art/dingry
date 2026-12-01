import { DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP } from "@/lib/editorial-heritage-head-logo-scale";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readEditorialHeadLogoScale } from "@/lib/supabase/editorial-heritage-head-logo-scale-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) return jsonNoStore(DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP);
  try {
    return jsonNoStore(await readEditorialHeadLogoScale());
  } catch {
    return jsonNoStore(DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP);
  }
}
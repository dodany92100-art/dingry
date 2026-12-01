import { DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP } from "@/lib/catalog-brand-logo-scale";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readCatalogBrandLogoScale } from "@/lib/supabase/catalog-brand-logo-scale-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) return jsonNoStore(DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP);
  try {
    return jsonNoStore(await readCatalogBrandLogoScale());
  } catch {
    return jsonNoStore(DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP);
  }
}
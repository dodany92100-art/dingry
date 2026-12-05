import { DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT } from "@/lib/atelier-editorial-block-shift";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readAtelierEditorialBlockShift } from "@/lib/supabase/atelier-editorial-block-shift-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) {
    return jsonNoStore(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT);
  }

  try {
    const shift = await readAtelierEditorialBlockShift();
    return jsonNoStore(shift);
  } catch {
    return jsonNoStore(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT);
  }
}
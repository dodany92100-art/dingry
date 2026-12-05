import { jsonNoStore } from "@/lib/http";
import { DEFAULT_LOOKBOOK_HEADER_SHIFT } from "@/lib/lookbook-header-shift";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readLookbookHeaderShift } from "@/lib/supabase/lookbook-header-shift-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) return jsonNoStore(DEFAULT_LOOKBOOK_HEADER_SHIFT);
  try {
    return jsonNoStore(await readLookbookHeaderShift());
  } catch {
    return jsonNoStore(DEFAULT_LOOKBOOK_HEADER_SHIFT);
  }
}
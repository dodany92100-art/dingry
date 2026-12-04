import { DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP } from "@/lib/editorial-heritage-head-tune-shift-x";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readEditorialHeadTuneShiftX } from "@/lib/supabase/editorial-heritage-head-tune-shift-x-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) return jsonNoStore(DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP);
  try {
    return jsonNoStore(await readEditorialHeadTuneShiftX());
  } catch {
    return jsonNoStore(DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP);
  }
}
import { DEFAULT_FYMA_MEDIA_SCALE_PERCENT } from "@/lib/editorial-fyma-media-scale";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readFymaMediaScalePercent } from "@/lib/supabase/editorial-fyma-media-scale-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) {
    return jsonNoStore({ fymaMediaScalePercent: DEFAULT_FYMA_MEDIA_SCALE_PERCENT });
  }
  try {
    const fymaMediaScalePercent = await readFymaMediaScalePercent();
    return jsonNoStore({ fymaMediaScalePercent });
  } catch {
    return jsonNoStore({ fymaMediaScalePercent: DEFAULT_FYMA_MEDIA_SCALE_PERCENT });
  }
}
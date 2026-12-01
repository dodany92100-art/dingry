import { DEFAULT_FYMA_COPY_WIDTH_PERCENT } from "@/lib/editorial-fyma-copy-width";
import { jsonNoStore } from "@/lib/http";
import { isSupabaseStoreEnabled } from "@/lib/supabase/server";
import { readFymaCopyWidthPercent } from "@/lib/supabase/editorial-fyma-copy-width-store";

export const runtime = "nodejs";

export async function GET() {
  if (!isSupabaseStoreEnabled()) {
    return jsonNoStore({ fymaCopyWidthPercent: DEFAULT_FYMA_COPY_WIDTH_PERCENT });
  }
  try {
    const fymaCopyWidthPercent = await readFymaCopyWidthPercent();
    return jsonNoStore({ fymaCopyWidthPercent });
  } catch {
    return jsonNoStore({ fymaCopyWidthPercent: DEFAULT_FYMA_COPY_WIDTH_PERCENT });
  }
}
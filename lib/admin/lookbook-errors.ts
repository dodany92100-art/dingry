import { adminCrmBackendFlags } from "@/lib/admin/admin-crm-route";
import { StoreConflictError, StoreUnavailableError } from "@/lib/admin/store-errors";
import { jsonNoStore } from "@/lib/http";

/**
 * Codes erreur lookbook CRM (support / debug).
 * LK001–LK019 API · LK0xx client (fiche éditeur).
 */
export const LOOKBOOK_ERROR = {
  SESSION: "LK001",
  BACKEND_CRM: "LK002",
  BACKEND_R2: "LK003",
  FORM_INVALID: "LK004",
  FIELDS_INVALID: "LK005",
  IMAGE_REQUIRED: "LK006",
  IMAGE_SERVER: "LK007",
  SLIDE_NOT_FOUND: "LK008",
  STORE_CONFLICT: "LK009",
  STORE_UNAVAILABLE: "LK010",
  SERVER: "LK011",
  JSON_INVALID: "LK012",
  REORDER: "LK013",
  UNSUPPORTED_REQUEST: "LK014",
  CLIENT_IMAGE: "LK015",
  CLIENT_TITLE: "LK016",
  CLIENT_WAIT_UPLOAD: "LK017",
  CLIENT_NETWORK: "LK018",
  CLIENT_SAVE: "LK019",
} as const;

export type LookbookErrorCode = (typeof LOOKBOOK_ERROR)[keyof typeof LOOKBOOK_ERROR];

export function formatLookbookError(message: string, code: LookbookErrorCode): string {
  const trimmed = message.trim();
  if (trimmed.includes(`[${code}]`)) return trimmed;
  return `${trimmed} [${code}]`;
}

export function lookbookErrorJson(
  code: LookbookErrorCode,
  message: string,
  status: number,
  extra?: Record<string, unknown>,
) {
  return jsonNoStore(
    {
      error: formatLookbookError(message, code),
      lookbookErrorCode: code,
      ...extra,
    },
    { status },
  );
}

export async function lookbookGuardResponse(blocked: Response): Promise<Response> {
  const payload = (await blocked.json().catch(() => ({}))) as { error?: string };
  const raw = typeof payload.error === "string" ? payload.error : "Backend CRM indisponible.";
  const code =
    raw.includes("R2") || raw.toLowerCase().includes("stockage")
      ? LOOKBOOK_ERROR.BACKEND_R2
      : LOOKBOOK_ERROR.BACKEND_CRM;
  return lookbookErrorJson(code, raw, blocked.status || 503, adminCrmBackendFlags());
}

export function respondLookbookWriteError(error: unknown, logTag: string, fallback: string): Response {
  if (error instanceof StoreUnavailableError) {
    const message = error.message.trim() || "Enregistrement indisponible.";
    return lookbookErrorJson(LOOKBOOK_ERROR.STORE_UNAVAILABLE, message, message ? 400 : 503, adminCrmBackendFlags());
  }
  if (error instanceof StoreConflictError) {
    return lookbookErrorJson(
      LOOKBOOK_ERROR.STORE_CONFLICT,
      "Conflit d'enregistrement. Réessayez.",
      503,
      adminCrmBackendFlags(),
    );
  }
  console.error(`[${logTag}]`, error instanceof Error ? error.message : error);
  const detail = error instanceof Error && error.message.trim() ? error.message.trim() : fallback;
  return lookbookErrorJson(LOOKBOOK_ERROR.SERVER, detail, 500, adminCrmBackendFlags());
}
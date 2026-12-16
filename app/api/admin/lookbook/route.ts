import { requireAdmin } from "@/lib/admin/auth";
import { revalidateLookbookVitrine } from "@/lib/revalidate-lookbook";
import {
  adminCrmBackendFlags,
  adminCrmMediaBackendGuard,
  adminCrmMediaReadGuard,
  respondAdminCrmReadError,
  respondAdminCrmWriteError,
} from "@/lib/admin/admin-crm-route";
import { parseLookbookFields } from "@/lib/admin/parse-lookbook";
import {
  adminLookbookSlideViews,
  createLookbookSlide,
  loadStoreReadOnly,
  reorderLookbookSlidesOrdered,
  validateCrmContentImageFile,
} from "@/lib/admin/store";
import {
  LOOKBOOK_ERROR,
  lookbookErrorJson,
  lookbookGuardResponse,
  respondLookbookWriteError,
} from "@/lib/admin/lookbook-errors";
import { preuploadedRectoFromForm } from "@/lib/admin/preuploaded-image";
import { jsonNoStore } from "@/lib/http";

export const runtime = "nodejs";

function revalidateLookbook() {
  revalidateLookbookVitrine();
}

export async function PATCH(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) {
    return lookbookErrorJson(LOOKBOOK_ERROR.SESSION, "Non autorisé.", 401);
  }

  const blocked = adminCrmMediaBackendGuard();
  if (blocked) return lookbookGuardResponse(blocked);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return lookbookErrorJson(LOOKBOOK_ERROR.JSON_INVALID, "Corps JSON invalide.", 400);
  }

  const orderedIds = Array.isArray(body.orderedIds)
    ? body.orderedIds.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
  if (orderedIds.length === 0) {
    return lookbookErrorJson(LOOKBOOK_ERROR.FIELDS_INVALID, "Liste orderedIds requise.", 400);
  }

  try {
    const slides = await reorderLookbookSlidesOrdered(orderedIds);
    if (!slides) {
      return lookbookErrorJson(LOOKBOOK_ERROR.REORDER, "Impossible de réordonner le lookbook.", 404);
    }
    revalidateLookbook();
    const store = await loadStoreReadOnly();
    return jsonNoStore({ slides: adminLookbookSlideViews(store) });
  } catch (error) {
    return respondLookbookWriteError(error, "admin lookbook PATCH reorder", "Impossible de réordonner le lookbook.");
  }
}

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const blocked = adminCrmMediaReadGuard();
  if (blocked) return blocked;

  try {
    const store = await loadStoreReadOnly();
    const slides = adminLookbookSlideViews(store);
    return jsonNoStore({ slides, ...adminCrmBackendFlags() });
  } catch (error) {
    return respondAdminCrmReadError(error, "admin lookbook GET", "Impossible de charger le lookbook.");
  }
}

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) {
    return lookbookErrorJson(LOOKBOOK_ERROR.SESSION, "Non autorisé.", 401);
  }

  const blocked = adminCrmMediaBackendGuard();
  if (blocked) return lookbookGuardResponse(blocked);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return lookbookErrorJson(LOOKBOOK_ERROR.FORM_INVALID, "Formulaire invalide.", 400);
  }

  const parsed = parseLookbookFields(formData);
  if (parsed.error || !parsed.fields.title) {
    return lookbookErrorJson(
      LOOKBOOK_ERROR.FIELDS_INVALID,
      parsed.error || "Champs invalides.",
      400,
    );
  }

  const image = formData.get("image");
  const preuploadedImage = preuploadedRectoFromForm(formData);
  const hasFile = image instanceof File && image.size > 0;
  if (!hasFile && !preuploadedImage) {
    return lookbookErrorJson(
      LOOKBOOK_ERROR.IMAGE_REQUIRED,
      "Une image R2 est requise (upload ou preupload).",
      400,
    );
  }

  if (hasFile) {
    const imageError = validateCrmContentImageFile(image as File);
    if (imageError) {
      return lookbookErrorJson(LOOKBOOK_ERROR.IMAGE_SERVER, imageError, 400);
    }
  }

  try {
    const slide = await createLookbookSlide({
      title: parsed.fields.title,
      caption: parsed.fields.caption ?? "",
      sortOrder: parsed.fields.sortOrder,
      frameStyle: parsed.fields.frameStyle ?? null,
      pieceAspect: parsed.fields.pieceAspect ?? null,
      file: hasFile ? (image as File) : undefined,
      preuploadedImage,
    });
    revalidateLookbook();
    return jsonNoStore({ slide }, { status: 201 });
  } catch (error) {
    return respondLookbookWriteError(error, "admin lookbook POST", "Impossible d'enregistrer la slide.");
  }
}

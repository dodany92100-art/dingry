import { requireAdmin } from "@/lib/admin/auth";
import { revalidateLookbookVitrine } from "@/lib/revalidate-lookbook";
import { adminCrmMediaBackendGuard } from "@/lib/admin/admin-crm-route";
import {
  LOOKBOOK_ERROR,
  lookbookErrorJson,
  lookbookGuardResponse,
  respondLookbookWriteError,
} from "@/lib/admin/lookbook-errors";
import { parseLookbookFields } from "@/lib/admin/parse-lookbook";
import {
  loadStoreReadOnly,
  removeLookbookSlide,
  reorderLookbookSlide,
  updateLookbookSlide,
  validateCrmContentImageFile,
} from "@/lib/admin/store";
import { preuploadedRectoFromForm } from "@/lib/admin/preuploaded-image";
import { jsonNoStore } from "@/lib/http";

export const runtime = "nodejs";

function revalidateLookbook() {
  revalidateLookbookVitrine();
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin();
  if (unauthorized) {
    return lookbookErrorJson(LOOKBOOK_ERROR.SESSION, "Non autorisé.", 401);
  }

  const blocked = adminCrmMediaBackendGuard();
  if (blocked) return lookbookGuardResponse(blocked);

  const { id } = await params;
  if (!id) {
    return lookbookErrorJson(LOOKBOOK_ERROR.SLIDE_NOT_FOUND, "Slide introuvable.", 404);
  }

  try {
    const store = await loadStoreReadOnly();
    const current = store.lookbook.find((item) => item.id === id);
    if (!current) {
      return lookbookErrorJson(LOOKBOOK_ERROR.SLIDE_NOT_FOUND, "Slide introuvable.", 404);
    }

    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("application/json")) {
      let body: Record<string, unknown>;
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        return lookbookErrorJson(LOOKBOOK_ERROR.JSON_INVALID, "Corps JSON invalide.", 400);
      }

      if (body.reorder === "up" || body.reorder === "down") {
        const slides = await reorderLookbookSlide(id, body.reorder);
        if (!slides) {
          return lookbookErrorJson(LOOKBOOK_ERROR.SLIDE_NOT_FOUND, "Slide introuvable.", 404);
        }
        revalidateLookbook();
        return jsonNoStore({ slides });
      }
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const parsed = parseLookbookFields(formData, { partial: true });
      if (parsed.error) {
        return lookbookErrorJson(LOOKBOOK_ERROR.FIELDS_INVALID, parsed.error, 400);
      }

      const image = formData.get("image");
      const preuploadedImage = preuploadedRectoFromForm(formData);
      let file: File | undefined;
      if (image instanceof File && image.size > 0) {
        const imageError = validateCrmContentImageFile(image);
        if (imageError) {
          return lookbookErrorJson(LOOKBOOK_ERROR.IMAGE_SERVER, imageError, 400);
        }
        file = image;
      }

      const slide = await updateLookbookSlide(
        id,
        {
          title: parsed.fields.title,
          caption: parsed.fields.caption,
          sortOrder: parsed.fields.sortOrder,
          frameStyle: parsed.fields.frameStyle,
          pieceAspect: parsed.fields.pieceAspect,
          preuploadedImage: preuploadedImage ?? undefined,
        },
        file,
      );
      if (!slide) {
        return lookbookErrorJson(LOOKBOOK_ERROR.SLIDE_NOT_FOUND, "Slide introuvable.", 404);
      }
      revalidateLookbook();
      return jsonNoStore({ slide });
    }

    return lookbookErrorJson(LOOKBOOK_ERROR.UNSUPPORTED_REQUEST, "Requête non supportée.", 400);
  } catch (error) {
    return respondLookbookWriteError(error, "admin lookbook PATCH", "Impossible de mettre à jour la slide.");
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin();
  if (unauthorized) {
    return lookbookErrorJson(LOOKBOOK_ERROR.SESSION, "Non autorisé.", 401);
  }

  const blocked = adminCrmMediaBackendGuard();
  if (blocked) return lookbookGuardResponse(blocked);

  const { id } = await params;
  if (!id) {
    return lookbookErrorJson(LOOKBOOK_ERROR.SLIDE_NOT_FOUND, "Slide introuvable.", 404);
  }

  try {
    const removed = await removeLookbookSlide(id);
    if (!removed) {
      return lookbookErrorJson(LOOKBOOK_ERROR.SLIDE_NOT_FOUND, "Slide introuvable.", 404);
    }
    revalidateLookbook();
    return jsonNoStore({ ok: true });
  } catch (error) {
    return respondLookbookWriteError(error, "admin lookbook DELETE", "Impossible de supprimer la slide.");
  }
}

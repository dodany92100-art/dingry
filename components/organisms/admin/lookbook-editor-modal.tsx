"use client";

import { FormEvent, useEffect, useState } from "react";
import type { AdminLookbookSlide, AdminLookbookSlideView } from "@/lib/admin/types";
import {
  appendPreuploadedImageFields,
  R2_LOOKBOOK_FOLDER,
  R2_LOOKBOOK_STAGING_FOLDER,
  type AdminImageUploadResponse,
} from "@/lib/client/admin-upload-image";
import { formatLookbookError, LOOKBOOK_ERROR } from "@/lib/admin/lookbook-errors";
import { prepareAndUploadAdminImage } from "@/lib/client/admin-media-upload";
import type { SaveLookbookResult } from "./hooks/use-admin-lookbook";
import { useAdminUploadGuard } from "./hooks/use-admin-upload-guard";

type LookbookEditorModalProps = {
  initial: AdminLookbookSlideView | null;
  busySlideId: string | null;
  onClose: () => void;
  onSubmit: (editingId: string | null, formData: FormData) => Promise<SaveLookbookResult>;
  onDelete: (slide: AdminLookbookSlideView) => Promise<boolean>;
};

export function LookbookEditorModal({
  initial,
  busySlideId,
  onClose,
  onSubmit,
  onDelete,
}: LookbookEditorModalProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [caption, setCaption] = useState(initial?.caption ?? "");
  const [frameStyle, setFrameStyle] = useState(initial?.frameStyle ?? "");
  const [pieceAspect, setPieceAspect] = useState(initial?.pieceAspect ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preuploaded, setPreuploaded] = useState<AdminImageUploadResponse | null>(null);
  const [imagePreview, setImagePreview] = useState(initial?.imageUrl ?? "");
  const [convertingImage, setConvertingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const editingId = initial?.id ?? null;
  const busy = saving || convertingImage || (editingId !== null && busySlideId === editingId);
  useAdminUploadGuard(busy);

  useEffect(() => {
    if (!imageFile) return;
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  async function handleImageChange(file: File | null) {
    if (!file) {
      if (convertingImage || saving) return;
      setImageFile(null);
      setPreuploaded(null);
      if (initial) setImagePreview(initial.imageUrl);
      return;
    }
    const priorPreview = imagePreview;
    const priorPreuploaded = preuploaded;
    setConvertingImage(true);
    setFormError("");
    const folder = editingId ? R2_LOOKBOOK_FOLDER(editingId) : R2_LOOKBOOK_STAGING_FOLDER;
    const result = await prepareAndUploadAdminImage(file, { folder, contentImage: true });
    setConvertingImage(false);
    if (!result.ok) {
      setFormError(formatLookbookError(result.error, LOOKBOOK_ERROR.CLIENT_IMAGE));
      setImageFile(null);
      setPreuploaded(priorPreuploaded);
      setImagePreview(priorPreview);
      return;
    }
    if (result.uploaded) {
      setPreuploaded(result.uploaded);
      setImageFile(null);
      setImagePreview(result.uploaded.url);
      return;
    }
    setPreuploaded(null);
    setImageFile(result.file);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      setFormError(formatLookbookError("Le titre est requis.", LOOKBOOK_ERROR.CLIENT_TITLE));
      return;
    }
    if (convertingImage) {
      setFormError(
        formatLookbookError("Attendez la fin de l’upload R2 avant d’enregistrer.", LOOKBOOK_ERROR.CLIENT_WAIT_UPLOAD),
      );
      return;
    }
    if (!editingId && !imageFile && !preuploaded?.url) {
      setFormError(formatLookbookError("Une image est requise.", LOOKBOOK_ERROR.IMAGE_REQUIRED));
      return;
    }
    setSaving(true);
    setFormError("");
    const formData = new FormData();
    formData.set("title", title.trim());
    formData.set("caption", caption.trim());
    formData.set("frameStyle", frameStyle || "auto");
    formData.set("pieceAspect", pieceAspect || "auto");
    if (imageFile) formData.set("image", imageFile);
    else appendPreuploadedImageFields(formData, preuploaded);
    const result = await onSubmit(editingId, formData);
    setSaving(false);
    if ("error" in result) {
      setFormError(result.error);
      return;
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[rgba(0,0,0,0.8)] p-4 pb-10 sm:p-8">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="w-full max-w-lg border border-white/10 bg-[#0a0a0a] p-5 md:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#FF3D00]">Lookbook</p>
            <h2 className="mt-2 text-lg font-bold uppercase tracking-wide">
              {editingId ? "Modifier la slide" : "Nouvelle slide"}
            </h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (busy) return;
              onClose();
            }}
            className="text-white/40 hover:text-white disabled:opacity-30"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        {formError ? <p className="mb-4 text-sm text-red-400">{formError}</p> : null}

        <label className="mb-4 block">
          <span className="mb-2 block text-[10px] uppercase tracking-[0.22em] text-white/45">Titre</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="w-full border border-white/15 bg-[#080808] px-3 py-2.5 text-sm text-white"
            required
          />
        </label>

        <label className="mb-4 block">
          <span className="mb-2 block text-[10px] uppercase tracking-[0.22em] text-white/45">Légende</span>
          <input
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            className="w-full border border-white/15 bg-[#080808] px-3 py-2.5 text-sm text-white"
          />
        </label>

        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.22em] text-white/45">
              Cadre vitrine
            </span>
            <select
              value={frameStyle}
              onChange={(event) => setFrameStyle(event.target.value)}
              className="w-full border border-white/15 bg-[#080808] px-3 py-2.5 text-sm text-white"
            >
              <option value="">Auto (emplacement moodboard)</option>
              <option value="bare">Nu · sans encadrement</option>
              <option value="archive">Contour blanc</option>
              <option value="polaroid">Polaroid</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-[10px] uppercase tracking-[0.22em] text-white/45">
              Format photo
            </span>
            <select
              value={pieceAspect}
              onChange={(event) => setPieceAspect(event.target.value)}
              className="w-full border border-white/15 bg-[#080808] px-3 py-2.5 text-sm text-white"
            >
              <option value="">Auto (emplacement moodboard)</option>
              <option value="portrait">Portrait 3:4</option>
              <option value="square">Carré 1:1</option>
              <option value="landscape">Paysage 4:3</option>
            </select>
          </label>
        </div>
        <p className="mb-4 text-[9px] leading-relaxed tracking-[0.08em] text-white/28">
          Auto conserve le montage actuel (formes variées). Choix manuel pour imposer polaroid, contour blanc ou
          ratio sur ce visuel uniquement.
        </p>

        <div className="mb-6">
          <span className="mb-2 block text-[10px] uppercase tracking-[0.22em] text-white/45">
            JPG / PNG → WebP auto · 8 Mo max {editingId ? "(optionnel)" : ""}
          </span>
          {imagePreview ? (
            <img src={imagePreview} alt="" className="mb-3 aspect-[3/4] w-full max-w-[200px] object-cover" />
          ) : null}
          {convertingImage ? (
            <p className="mb-2 text-[10px] uppercase tracking-[0.16em] text-amber-300/90">
              Upload R2 en cours… ne fermez pas cette fenêtre.
            </p>
          ) : null}
          <input
            type="file"
            accept="image/*"
            disabled={busy}
            onChange={(event) => void handleImageChange(event.target.files?.[0] ?? null)}
            className="block w-full text-xs text-white/55 disabled:opacity-40"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy}
            className="bg-white px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-black disabled:opacity-40"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          {initial ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onDelete(initial).then((ok) => ok && onClose())}
              className="border border-red-500/40 px-5 py-3 text-[11px] uppercase tracking-[0.22em] text-red-400 disabled:opacity-40"
            >
              Supprimer
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}

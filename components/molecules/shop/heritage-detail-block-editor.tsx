"use client";

import { AdminImageDropField } from "@/components/molecules/admin/admin-image-drop-field";
import {
  STOREFRONT_COPY_LIMITS,
  type ShopStorefrontHeritageDetailBlock,
} from "@/lib/shop-storefront-copy";
import { VITRINE_HERITAGE_DETAIL_IMAGE_MAX_LABEL } from "@/lib/admin/image-limits";

function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="text-[9px] tabular-nums text-white/35">
      {value.length}/{max}
    </span>
  );
}

type HeritageDetailBlockEditorProps = {
  label: string;
  block: ShopStorefrontHeritageDetailBlock;
  uploading: boolean;
  uploadError?: string | null;
  onChange: (patch: Partial<ShopStorefrontHeritageDetailBlock>) => void;
  onFile: (file: File) => void;
  /** CRM : champs arrondis · crayon vitrine : bord carré sombre. */
  fieldClassName?: string;
  bodyRows?: number;
};

export function HeritageDetailBlockEditor({
  label,
  block,
  uploading,
  uploadError,
  onChange,
  onFile,
  fieldClassName = "w-full rounded border border-white/12 bg-black/40 px-3 py-2 text-sm text-white",
  bodyRows = 6,
}: HeritageDetailBlockEditorProps) {
  return (
    <div className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-3 sm:p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#c9a227]/90">{label}</p>
      <label className="block">
        <span className="mb-1 flex justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-white/40">
          Titre
          <CharCount value={block.title} max={STOREFRONT_COPY_LIMITS.heritageDetailTitle} />
        </span>
        <input
          type="text"
          maxLength={STOREFRONT_COPY_LIMITS.heritageDetailTitle}
          value={block.title}
          className={fieldClassName}
          onChange={(event) => onChange({ title: event.target.value })}
        />
      </label>
      <label className="block">
        <span className="mb-1 flex justify-between gap-2 text-[9px] uppercase tracking-[0.12em] text-white/40">
          Texte
          <CharCount value={block.body} max={STOREFRONT_COPY_LIMITS.heritageDetailBody} />
        </span>
        <textarea
          rows={bodyRows}
          maxLength={STOREFRONT_COPY_LIMITS.heritageDetailBody}
          value={block.body}
          className={`${fieldClassName} resize-y leading-relaxed`}
          onChange={(event) => onChange({ body: event.target.value })}
        />
      </label>
      <div className="space-y-2">
        <span className="block text-[9px] uppercase tracking-[0.12em] text-white/40">Photo</span>
        <div className="overflow-hidden rounded-lg border border-white/10 bg-black">
          {block.imageUrl.trim() ? (
            <img
              src={block.imageUrl}
              alt=""
              className="mx-auto block max-h-48 w-full object-contain"
            />
          ) : (
            <p className="px-3 py-8 text-center text-[10px] uppercase tracking-[0.12em] text-white/35">
              Aucune image
            </p>
          )}
        </div>
        <AdminImageDropField
          converting={uploading}
          onFile={onFile}
          hint={`WebP auto · ${VITRINE_HERITAGE_DETAIL_IMAGE_MAX_LABEL} max`}
        />
        <p className="text-[9px] tracking-[0.12em] text-white/35">Portrait conseillé (3:4)</p>
        {uploadError ? (
          <p className="text-[10px] uppercase tracking-[0.12em] text-red-400/90">{uploadError}</p>
        ) : null}
        <label className="block pt-1">
          <span className="mb-1 text-[9px] uppercase tracking-[0.12em] text-white/35">URL (optionnel)</span>
          <input
            type="url"
            maxLength={STOREFRONT_COPY_LIMITS.heritageDetailImageUrl}
            value={block.imageUrl}
            className={fieldClassName}
            onChange={(event) => onChange({ imageUrl: event.target.value })}
          />
        </label>
      </div>
    </div>
  );
}
"use client";

import type { EditorialBannerId } from "@/lib/editorial-sections";
import {
  STOREFRONT_COPY_LIMITS,
  type ShopStorefrontEditorialBannerFields,
} from "@/lib/shop-storefront-copy";

function CharCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="text-[9px] tabular-nums text-white/35">
      {value.length}/{max}
    </span>
  );
}

const FIELD_DEFS: {
  key: keyof ShopStorefrontEditorialBannerFields;
  label: string;
  max: number;
  multiline: boolean;
}[] = [
  { key: "title", label: "Titre", max: STOREFRONT_COPY_LIMITS.editorialTitle, multiline: true },
  { key: "lead", label: "Accroche (filet doré / rail)", max: STOREFRONT_COPY_LIMITS.editorialLead, multiline: false },
  { key: "kickerRight", label: "Surtitre colonne", max: STOREFRONT_COPY_LIMITS.editorialKicker, multiline: false },
  { key: "hookLeft", label: "Texte gauche (optionnel)", max: STOREFRONT_COPY_LIMITS.editorialHook, multiline: false },
  { key: "bodyRight", label: "Corps de texte", max: STOREFRONT_COPY_LIMITS.editorialBody, multiline: true },
  { key: "bodySignOff", label: "Signature (FYMA)", max: STOREFRONT_COPY_LIMITS.editorialSignOff, multiline: false },
];

type EditorialBannerCopyFieldsProps = {
  bannerId: EditorialBannerId;
  block: ShopStorefrontEditorialBannerFields;
  fieldClassName: string;
  onChange: (patch: Partial<ShopStorefrontEditorialBannerFields>) => void;
};

export function EditorialBannerCopyFields({
  bannerId,
  block,
  fieldClassName,
  onChange,
}: EditorialBannerCopyFieldsProps) {
  const bannerLabel =
    bannerId === "dingry" ? "DINGRY" : bannerId === "rockTheStreet" ? "Rock The Street" : "Fuck You Mon Amour";

  return (
    <div className="grid gap-3">
      <p className="text-[10px] uppercase tracking-[0.14em] text-[#c9a227]">{bannerLabel}</p>
      {FIELD_DEFS.map(({ key, label, max, multiline }) => (
        <label key={key} className="block">
          <span className="mb-1 flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.14em] text-white/45">
            {label}
            <CharCount value={block[key]} max={max} />
          </span>
          {multiline ? (
            <textarea
              rows={key === "bodyRight" ? 8 : 3}
              maxLength={max}
              value={block[key]}
              className={`${fieldClassName} resize-y leading-relaxed`}
              onChange={(event) => onChange({ [key]: event.target.value })}
            />
          ) : (
            <input
              type="text"
              maxLength={max}
              value={block[key]}
              className={fieldClassName}
              onChange={(event) => onChange({ [key]: event.target.value })}
            />
          )}
        </label>
      ))}
    </div>
  );
}
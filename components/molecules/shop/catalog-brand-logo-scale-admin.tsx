"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";
import {
  CATALOG_BRAND_LOGO_SCALE_MAX,
  CATALOG_BRAND_LOGO_SCALE_MIN,
  catalogBrandLogoScaleLabel,
  type CatalogBrandLogoScaleMap,
} from "@/lib/catalog-brand-logo-scale";
import type { Brand } from "@/lib/admin/types";
import type { ShopJsonMapSaveStatus } from "@/hooks/use-shop-json-map";

type CatalogBrandLogoScaleAdminProps = {
  logoScales: CatalogBrandLogoScaleMap;
  saveStatus: ShopJsonMapSaveStatus;
  dirty: boolean;
  onScaleChange: (brand: Brand, value: number) => void;
  onSave: () => void;
  onReset: () => void;
};

export function CatalogBrandLogoScaleAdmin({
  logoScales,
  saveStatus,
  dirty,
  onScaleChange,
  onSave,
  onReset,
}: CatalogBrandLogoScaleAdminProps) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        className="pointer-events-auto absolute right-0 top-0 z-[2] inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/70 text-[#c9a227]"
        aria-label="Régler la taille des logos marques"
        onClick={() => setOpen(true)}
      >
        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
    );
  }

  return (
    <div className="pointer-events-auto relative mb-3 space-y-3 rounded-lg border border-[#c9a227]/40 bg-black/88 p-3 sm:p-4">
      <button
        type="button"
        className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/80 text-[#c9a227]"
        aria-label="Masquer le réglage des logos marques"
        onClick={() => setOpen(false)}
      >
        <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
      </button>
      <div className="grid gap-3 pt-6 md:grid-cols-3 md:pt-2">
        {CATALOG_BRAND_LOGO_BAND.map((item) => (
          <label
            key={item.brand}
            className="grid gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#c9a227]"
          >
            <span>
              {catalogBrandLogoScaleLabel(item.brand)} · {logoScales[item.brand]}%
            </span>
            <input
              type="range"
              min={CATALOG_BRAND_LOGO_SCALE_MIN}
              max={CATALOG_BRAND_LOGO_SCALE_MAX}
              step={1}
              value={logoScales[item.brand]}
              aria-label={`Taille logo ${item.label}`}
              className="dingry-footer-shift-range"
              onChange={(event) => onScaleChange(item.brand, Number(event.target.value))}
            />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="h-10 min-w-28 border border-[#c9a227]/70 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c9a227] disabled:opacity-40"
          disabled={saveStatus === "saving" || !dirty}
          onClick={onSave}
        >
          {saveStatus === "saving" ? "Enregistrement…" : saveStatus === "error" ? "Réessayer" : "Enregistrer"}
        </button>
        <button
          type="button"
          className="h-10 border border-white/25 px-4 text-[10px] uppercase tracking-[0.12em] text-white/75 disabled:opacity-40"
          disabled={saveStatus === "saving"}
          onClick={onReset}
        >
          Réinitialiser
        </button>
      </div>
    </div>
  );
}
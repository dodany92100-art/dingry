"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";
import {
  CATALOG_BRAND_LOGO_SCALE_MAX,
  CATALOG_BRAND_LOGO_SCALE_MIN,
  catalogBrandLogoScaleLabel,
  type CatalogBrandLogoScaleMap,
} from "@/lib/catalog-brand-logo-scale";
import type { Brand } from "@/lib/admin/types";
import type { ShopJsonMapSaveStatus } from "@/hooks/use-shop-json-map";
import { ADMIN_STOREFRONT_PENCIL_BTN_CLASS } from "@/components/molecules/shop/admin-storefront-copy-panel";
import {
  BannerAdminSmartTunePanel,
  type BannerAdminTuneModule,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";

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
  const [activeBrand, setActiveBrand] = useState<Brand>(CATALOG_BRAND_LOGO_BAND[0]!.brand);

  const logoScaleModules = useMemo((): BannerAdminTuneModule[] => {
    return CATALOG_BRAND_LOGO_BAND.map((item) => ({
      id: item.brand,
      label: catalogBrandLogoScaleLabel(item.brand),
      value: logoScales[item.brand],
      min: CATALOG_BRAND_LOGO_SCALE_MIN,
      max: CATALOG_BRAND_LOGO_SCALE_MAX,
      step: 1,
      valueLabel: `${catalogBrandLogoScaleLabel(item.brand)} · ${logoScales[item.brand]}%`,
      ariaLabel: `Taille logo ${item.label}`,
      onChange: (value: number) => onScaleChange(item.brand, value),
    }));
  }, [logoScales, onScaleChange]);

  if (!open) {
    return (
      <button
        type="button"
        className={`${ADMIN_STOREFRONT_PENCIL_BTN_CLASS} pointer-events-auto absolute right-0 top-0 z-[2]`}
        aria-label="Régler la taille des logos marques"
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
    );
  }

  return (
    <div className="pointer-events-auto relative mb-3">
      <BannerAdminSmartTunePanel
        hint="Choisissez une marque · un curseur de taille."
        modules={logoScaleModules}
        activeId={activeBrand}
        onSelect={(id) => setActiveBrand(id as Brand)}
        onSave={onSave}
        onReset={onReset}
        onClose={() => setOpen(false)}
        saveDisabled={!dirty}
        saving={saveStatus === "saving"}
        saveLabel={
          saveStatus === "saving"
            ? "Enregistrement…"
            : !dirty
              ? "Fermer"
              : saveStatus === "error"
                ? "Réessayer"
                : "Enregistrer"
        }
      />
    </div>
  );
}
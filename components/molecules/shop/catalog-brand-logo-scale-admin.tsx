"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";
import {
  CATALOG_BRAND_LOGO_SCALE_BOUNDS,
  CATALOG_BRAND_LOGO_SCALE_MAX,
  CATALOG_BRAND_LOGO_SCALE_MIN,
  catalogBrandLogoScaleLabel,
  type CatalogBrandLogoScaleMap,
} from "@/lib/catalog-brand-logo-scale";
import type { Brand } from "@/lib/admin/types";
import type { ShopJsonMapSaveStatus } from "@/hooks/use-shop-json-map";
import { ADMIN_STOREFRONT_PENCIL_BTN_CLASS } from "@/components/molecules/shop/admin-storefront-copy-panel";
import {
  adminSmartTuneSaveLabel,
  BannerAdminSmartTunePanel,
  BannerAdminTunePanelBridge,
  buildNumericSliderModules,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";

type CatalogBrandLogoScaleAdminProps = {
  logoScales: CatalogBrandLogoScaleMap;
  saveStatus: ShopJsonMapSaveStatus;
  dirty: boolean;
  onScaleChange: (brand: Brand, value: number) => void;
  onSave: () => void;
  onReset: () => void;
  onOpenChange?: (open: boolean) => void;
  onActiveBrandChange?: (brand: Brand) => void;
};

export function CatalogBrandLogoScaleAdmin({
  logoScales,
  saveStatus,
  dirty,
  onScaleChange,
  onSave,
  onReset,
  onOpenChange,
  onActiveBrandChange,
}: CatalogBrandLogoScaleAdminProps) {
  const [open, setOpen] = useState(false);

  function setPanelOpen(next: boolean) {
    setOpen(next);
    onOpenChange?.(next);
  }
  const [activeBrand, setActiveBrand] = useState<Brand>(CATALOG_BRAND_LOGO_BAND[0]!.brand);

  useEffect(() => {
    if (open) onActiveBrandChange?.(activeBrand);
  }, [activeBrand, onActiveBrandChange, open]);

  const logoScaleModules = useMemo(() => {
    const keys = CATALOG_BRAND_LOGO_BAND.map((item) => item.brand);
    const labels = Object.fromEntries(
      CATALOG_BRAND_LOGO_BAND.map((item) => [item.brand, catalogBrandLogoScaleLabel(item.brand)]),
    ) as Record<Brand, string>;
    return buildNumericSliderModules(keys, {
      labels,
      values: logoScales,
      min: CATALOG_BRAND_LOGO_SCALE_MIN,
      max: CATALOG_BRAND_LOGO_SCALE_MAX,
      bounds: CATALOG_BRAND_LOGO_SCALE_BOUNDS,
      onChange: onScaleChange,
      formatValueLabel: (key, value) => `${catalogBrandLogoScaleLabel(key)} · ${value}%`,
      formatAriaLabel: (key) => {
        const item = CATALOG_BRAND_LOGO_BAND.find((entry) => entry.brand === key);
        return `Taille logo ${item?.label ?? key}`;
      },
    });
  }, [logoScales, onScaleChange]);

  if (!open) {
    return (
      <button
        type="button"
        className={`${ADMIN_STOREFRONT_PENCIL_BTN_CLASS} pointer-events-auto absolute bottom-0 right-0 z-[2] translate-y-1/2`}
        aria-label="Régler la taille des logos marques"
        onClick={() => setPanelOpen(true)}
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
    );
  }

  return (
    <BannerAdminTunePanelBridge dragKey="catalog-brand-logos" className="pointer-events-auto">
      <BannerAdminSmartTunePanel
        hint="Logos marques · repères or · aimant 100 %"
        modules={logoScaleModules}
        activeId={activeBrand}
        onSelect={(id) => {
          const brand = id as Brand;
          setActiveBrand(brand);
          onActiveBrandChange?.(brand);
        }}
        onSave={onSave}
        onReset={onReset}
        onClose={() => setPanelOpen(false)}
        saveDisabled={!dirty}
        saving={saveStatus === "saving"}
        saveLabel={adminSmartTuneSaveLabel(dirty, saveStatus)}
      />
    </BannerAdminTunePanelBridge>
  );
}
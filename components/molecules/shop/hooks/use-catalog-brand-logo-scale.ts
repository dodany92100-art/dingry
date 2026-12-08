"use client";

import { useCallback } from "react";
import type { Brand } from "@/lib/admin/types";
import {
  clampCatalogBrandLogoScale,
  DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP,
  normalizeCatalogBrandLogoScaleMap,
  type CatalogBrandLogoScaleMap,
} from "@/lib/catalog-brand-logo-scale";
import { useShopJsonMap } from "@/hooks/use-shop-json-map";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";

const SHOP_SCALE_PATH = "/api/shop/catalog-brand-logo-scale";
const ADMIN_SCALE_PATH = "/api/admin/shop/catalog-brand-logo-scale";

export function useCatalogBrandLogoScale(adminAdjust: boolean) {
  const { map, updateKey, save, reset, saveStatus, dirty } = useShopJsonMap<CatalogBrandLogoScaleMap>({
    shopPath: SHOP_SCALE_PATH,
    adminPath: ADMIN_SCALE_PATH,
    defaultMap: DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP,
    normalize: normalizeCatalogBrandLogoScaleMap,
    adminPersist: adminAdjust,
  });

  const updateBrandScale = useCallback(
    (brand: Brand, value: number) => {
      updateKey(brand, clampCatalogBrandLogoScale(snapAdminTuneAxis(value, 100, 8), brand));
    },
    [updateKey],
  );

  return {
    logoScales: map,
    updateBrandScale,
    saveScale: save,
    resetScale: reset,
    saveStatus,
    dirty,
  };
}
"use client";

import { useCallback } from "react";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import {
  clampEditorialHeadLogoScale,
  DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP,
  normalizeEditorialHeadLogoScaleMap,
  type EditorialHeadLogoScaleMap,
} from "@/lib/editorial-heritage-head-logo-scale";
import { useShopJsonMap } from "@/hooks/use-shop-json-map";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";

const SHOP_PATH = "/api/shop/editorial-heritage-head-logo-scale";
const ADMIN_PATH = "/api/admin/shop/editorial-heritage-head-logo-scale";

export function useEditorialHeadLogoScale(adminAdjust: boolean) {
  const { map, updateKey, save, reset, saveStatus, dirty } = useShopJsonMap<EditorialHeadLogoScaleMap>({
    shopPath: SHOP_PATH,
    adminPath: ADMIN_PATH,
    defaultMap: DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP,
    normalize: normalizeEditorialHeadLogoScaleMap,
    adminPersist: adminAdjust,
  });

  const updateHeadLogoScale = useCallback(
    (id: EditorialBannerId, value: number) => {
      updateKey(id, clampEditorialHeadLogoScale(snapAdminTuneAxis(value, 100, 8), id));
    },
    [updateKey],
  );

  return {
    headLogoScales: map,
    updateHeadLogoScale,
    saveScales: save,
    resetScales: reset,
    saveStatus,
    dirty,
  };
}
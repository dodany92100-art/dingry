"use client";

import { useCallback } from "react";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import {
  clampEditorialHeadTuneShiftX,
  clampEditorialHeadTuneShiftY,
  editorialHeadTuneShiftYKey,
  DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP,
  editorialHeadTuneShiftKey,
  normalizeEditorialHeadTuneShiftXMap,
  type EditorialHeadTuneShiftTarget,
  type EditorialHeadTuneShiftXMap,
} from "@/lib/editorial-heritage-head-tune-shift-x";
import { useShopJsonMap } from "@/hooks/use-shop-json-map";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";

const SHOP_PATH = "/api/shop/editorial-heritage-head-tune-shift-x";
const ADMIN_PATH = "/api/admin/shop/editorial-heritage-head-tune-shift-x";

export function useEditorialHeadTuneShiftX(adminAdjust: boolean) {
  const { map, updateKey, save, reset, saveStatus, dirty } = useShopJsonMap<EditorialHeadTuneShiftXMap>({
    shopPath: SHOP_PATH,
    adminPath: ADMIN_PATH,
    defaultMap: DEFAULT_EDITORIAL_HEAD_TUNE_SHIFT_X_MAP,
    normalize: normalizeEditorialHeadTuneShiftXMap,
    adminPersist: adminAdjust,
  });

  const updateHeadTuneShiftX = useCallback(
    (bannerId: EditorialBannerId, target: EditorialHeadTuneShiftTarget, value: number) => {
      updateKey(
        editorialHeadTuneShiftKey(bannerId, target),
        clampEditorialHeadTuneShiftX(snapAdminTuneAxis(value, 0, 8)),
      );
    },
    [updateKey],
  );

  const updateHeadTuneShiftY = useCallback(
    (bannerId: EditorialBannerId, target: EditorialHeadTuneShiftTarget, value: number) => {
      updateKey(
        editorialHeadTuneShiftYKey(bannerId, target),
        clampEditorialHeadTuneShiftY(snapAdminTuneAxis(value, 0, 8)),
      );
    },
    [updateKey],
  );

  return {
    headTuneShiftXMap: map,
    updateHeadTuneShiftX,
    updateHeadTuneShiftY,
    saveHeadTuneShiftX: save,
    resetHeadTuneShiftX: reset,
    saveStatus,
    dirty,
  };
}
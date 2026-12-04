"use client";

import { useCallback } from "react";
import {
  clampFymaMediaScalePercent,
  DEFAULT_FYMA_MEDIA_SCALE_PERCENT,
  normalizeFymaMediaScalePercent,
} from "@/lib/editorial-fyma-media-scale";
import { useShopScalarValue } from "@/hooks/use-shop-scalar-value";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";

const SHOP_PATH = "/api/shop/editorial-fyma-media-scale";
const ADMIN_PATH = "/api/admin/shop/editorial-fyma-media-scale";

function parseFymaMediaResponse(data: unknown): number {
  return normalizeFymaMediaScalePercent(data);
}

export function useEditorialFymaMediaScale(adminAdjust: boolean) {
  const { value, update, save, reset, saveStatus, dirty } = useShopScalarValue({
    shopPath: SHOP_PATH,
    adminPath: ADMIN_PATH,
    defaultValue: DEFAULT_FYMA_MEDIA_SCALE_PERCENT,
    adminPersist: adminAdjust,
    parse: parseFymaMediaResponse,
    serialize: (scalePercent) => ({ fymaMediaScalePercent: scalePercent }),
  });

  const updateFymaMediaScale = useCallback(
    (next: number) => {
      update(clampFymaMediaScalePercent(snapAdminTuneAxis(next, 100, 8)));
    },
    [update],
  );

  return {
    fymaMediaScalePercent: value,
    updateFymaMediaScale,
    saveMediaScale: save,
    resetMediaScale: reset,
    saveStatus,
    dirty,
  };
}
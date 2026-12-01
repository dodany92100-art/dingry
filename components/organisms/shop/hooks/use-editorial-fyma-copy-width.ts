"use client";

import { useCallback } from "react";
import {
  clampFymaCopyWidthPercent,
  DEFAULT_FYMA_COPY_WIDTH_PERCENT,
  normalizeFymaCopyWidthPercent,
} from "@/lib/editorial-fyma-copy-width";
import { useShopScalarValue } from "@/hooks/use-shop-scalar-value";

const SHOP_PATH = "/api/shop/editorial-fyma-copy-width";
const ADMIN_PATH = "/api/admin/shop/editorial-fyma-copy-width";

function parseFymaCopyResponse(data: unknown): number {
  return normalizeFymaCopyWidthPercent(data);
}

export function useEditorialFymaCopyWidth(adminAdjust: boolean) {
  const { value, update, save, reset, saveStatus, dirty } = useShopScalarValue({
    shopPath: SHOP_PATH,
    adminPath: ADMIN_PATH,
    defaultValue: DEFAULT_FYMA_COPY_WIDTH_PERCENT,
    adminPersist: adminAdjust,
    parse: parseFymaCopyResponse,
    serialize: (widthPercent) => ({ fymaCopyWidthPercent: widthPercent }),
  });

  const updateFymaCopyWidth = useCallback(
    (next: number) => {
      update(clampFymaCopyWidthPercent(next));
    },
    [update],
  );

  return {
    fymaCopyWidthPercent: value,
    updateFymaCopyWidth,
    saveWidth: save,
    resetWidth: reset,
    saveStatus,
    dirty,
  };
}
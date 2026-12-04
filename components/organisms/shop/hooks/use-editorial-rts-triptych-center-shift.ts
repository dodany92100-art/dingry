"use client";

import { useCallback } from "react";
import {
  clampRtsTriptychCenterShiftPx,
  DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS,
  normalizeRtsTriptychBlockShifts,
  type RtsTriptychBlockId,
  type RtsTriptychBlockShifts,
} from "@/lib/editorial-rts-triptych-center-shift";
import { useShopJsonMap } from "@/hooks/use-shop-json-map";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";

const SHOP_PATH = "/api/shop/editorial-rts-triptych-center-shift";
const ADMIN_PATH = "/api/admin/shop/editorial-rts-triptych-center-shift";

function parseRtsTriptychResponse(data: unknown): RtsTriptychBlockShifts {
  return normalizeRtsTriptychBlockShifts(data);
}

export function useEditorialRtsTriptychCenterShift(adminAdjust: boolean) {
  const { map, updateKey, save, reset, saveStatus, dirty } = useShopJsonMap<RtsTriptychBlockShifts>({
    shopPath: SHOP_PATH,
    adminPath: ADMIN_PATH,
    defaultMap: DEFAULT_RTS_TRIPTYCH_BLOCK_SHIFTS,
    normalize: parseRtsTriptychResponse,
    adminPersist: adminAdjust,
  });

  const updateRtsTriptychBlockShift = useCallback(
    (id: RtsTriptychBlockId, value: number) => {
      updateKey(id, clampRtsTriptychCenterShiftPx(snapAdminTuneAxis(value, 0)));
    },
    [updateKey],
  );

  return {
    rtsTriptychBlockShifts: map,
    updateRtsTriptychBlockShift,
    saveShift: save,
    resetShift: reset,
    saveStatus,
    dirty,
  };
}
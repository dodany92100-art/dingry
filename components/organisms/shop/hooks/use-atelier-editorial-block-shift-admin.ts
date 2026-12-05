"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildNumericSliderModules } from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";
import {
  ATELIER_EDITORIAL_BLOCK_SHIFT_BOUNDS,
  ATELIER_EDITORIAL_BLOCK_SHIFT_ORDER,
  ATELIER_EDITORIAL_BLOCK_SHIFT_STEP,
  DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT,
  atelierEditorialBlockAxisFromShiftKey,
  atelierEditorialBlockFromShiftKey,
  atelierEditorialBlockShiftKey,
  atelierEditorialBlockStyle,
  isAtelierEditorialBlockScaleKey,
  clampAtelierEditorialBlockShift,
  normalizeAtelierEditorialBlockShift,
  type AtelierEditorialBlockId,
  type AtelierEditorialBlockShift,
  type AtelierEditorialBlockShiftKey,
} from "@/lib/atelier-editorial-block-shift";

const SLIDER_LABELS: Record<AtelierEditorialBlockShiftKey, string> = {
  headlineX: "Titre ↔",
  headlineY: "Titre ↕",
  headlineScale: "Taille titre",
  bodyX: "Sous-titre ↔",
  bodyY: "Sous-titre ↕",
  bodyScale: "Taille sous-titre",
  surchargeX: "Sous-titre 2 ↔",
  surchargeY: "Sous-titre 2 ↕",
  surchargeScale: "Taille sous-titre 2",
};

const SHOP_PATH = "/api/shop/atelier-editorial-block-shift";
const ADMIN_PATH = "/api/admin/shop/atelier-editorial-block-shift";

export function useAtelierEditorialBlockShiftAdmin(adminAdjust: boolean) {
  const [shift, setShift] = useState<AtelierEditorialBlockShift>(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT);
  const [shiftStatus, setShiftStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [shiftDirty, setShiftDirty] = useState(false);
  const [shiftEditorOpen, setShiftEditorOpen] = useState(false);
  const [activeKey, setActiveKey] = useState<AtelierEditorialBlockShiftKey>("headlineX");
  const shiftRef = useRef<AtelierEditorialBlockShift>(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT);
  const shiftTouchedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void fetch(SHOP_PATH)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Partial<AtelierEditorialBlockShift> | null) => {
        if (cancelled || !data || shiftTouchedRef.current) return;
        const next = normalizeAtelierEditorialBlockShift(data);
        shiftRef.current = next;
        setShift(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function updateShift(key: AtelierEditorialBlockShiftKey, value: number) {
    const snapTarget = isAtelierEditorialBlockScaleKey(key) ? 100 : 0;
    const next = {
      ...shiftRef.current,
      [key]: clampAtelierEditorialBlockShift(key, snapAdminTuneAxis(value, snapTarget)),
    };
    shiftTouchedRef.current = true;
    shiftRef.current = next;
    setShift(next);
    setShiftDirty(true);
    setShiftStatus("idle");
  }

  function resetShift() {
    if (shiftStatus === "saving") return;
    shiftTouchedRef.current = true;
    shiftRef.current = DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT;
    setShift(DEFAULT_ATELIER_EDITORIAL_BLOCK_SHIFT);
    setShiftDirty(true);
    setShiftStatus("idle");
  }

  const shiftModules = useMemo(
    () =>
      buildNumericSliderModules(ATELIER_EDITORIAL_BLOCK_SHIFT_ORDER, {
        labels: SLIDER_LABELS,
        values: shift,
        min: -320,
        max: 320,
        bounds: ATELIER_EDITORIAL_BLOCK_SHIFT_BOUNDS,
        step: ATELIER_EDITORIAL_BLOCK_SHIFT_STEP,
        onChange: updateShift,
        formatValueLabel: (key, value, label) => {
          if (isAtelierEditorialBlockScaleKey(key)) {
            return `${label} · ${value}%`;
          }
          const axis =
            key.endsWith("Y")
              ? value > 0
                ? "bas"
                : value < 0
                  ? "haut"
                  : "0"
              : value > 0
                ? "droite"
                : value < 0
                  ? "gauche"
                  : "0";
          return `${label} · ${value}px${axis === "0" ? "" : ` (${axis})`}`;
        },
      }),
    [shift],
  );

  const guideAxes = useMemo(() => {
    const value = shift[activeKey];
    if (isAtelierEditorialBlockScaleKey(activeKey)) {
      return { horizontal: { value, snapTo: 100, label: "taille · 100 %" } };
    }
    if (activeKey.endsWith("X")) {
      return { horizontal: { value, snapTo: 0, label: "centre · 0 px" } };
    }
    if (activeKey.endsWith("Y")) {
      return { vertical: { value, snapTo: 0, label: "centre · 0 px" } };
    }
    return {};
  }, [shift, activeKey]);

  function saveShift() {
    if (!adminAdjust || shiftStatus === "saving") return;
    setShiftStatus("saving");
    void fetch(ADMIN_PATH, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(shiftRef.current),
    })
      .then((response) => {
        if (!response.ok) {
          setShiftStatus("error");
          return;
        }
        setShiftDirty(false);
        setShiftStatus("saved");
        setShiftEditorOpen(false);
      })
      .catch(() => setShiftStatus("error"));
  }

  function blockStyle(block: AtelierEditorialBlockId) {
    return atelierEditorialBlockStyle(shift, block);
  }

  const activeBlock = atelierEditorialBlockFromShiftKey(activeKey);

  function selectBlock(block: AtelierEditorialBlockId) {
    const axis = atelierEditorialBlockAxisFromShiftKey(activeKey);
    setActiveKey(atelierEditorialBlockShiftKey(block, axis));
  }

  return {
    shiftEditorOpen,
    setShiftEditorOpen,
    activeKey,
    setActiveKey,
    shiftModules,
    guideAxes,
    saveShift,
    resetShift,
    shiftDirty,
    shiftStatus,
    blockStyle,
    activeBlock,
    selectBlock,
  };
}
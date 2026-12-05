"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildNumericSliderModules } from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import { adminTuneShiftCssVars } from "@/lib/admin-tune-responsive-shift";
import { snapFooterColumnShiftAxis } from "@/lib/footer-column-shift-snap";
import {
  clampLookbookHeaderShift,
  clampLookbookHeaderShiftY,
  DEFAULT_LOOKBOOK_HEADER_SHIFT,
  LOOKBOOK_HEADER_SHIFT_SLIDER_MAX,
  LOOKBOOK_HEADER_SHIFT_SLIDER_MIN,
  LOOKBOOK_HEADER_SHIFT_SLIDER_STEP,
  LOOKBOOK_HEADER_SHIFT_Y_MAX,
  LOOKBOOK_HEADER_SHIFT_Y_MIN,
  LOOKBOOK_HEADER_SHIFT_Y_STEP,
  LOOKBOOK_HEADER_TARGET_IDS,
  lookbookHeaderShiftForVitrine,
  lookbookHeaderShiftYKey,
  lookbookHeaderShiftsEqual,
  normalizeLookbookHeaderShift,
  type LookbookHeaderShift,
  type LookbookHeaderTargetId,
} from "@/lib/lookbook-header-shift";

const TARGET_LABELS: Record<LookbookHeaderTargetId, string> = {
  eyebrow: "Surtitre",
  logo: "Logo",
  subtitle: "Titre archives",
};

export function useLookbookHeaderShiftAdmin(adminAdjust: boolean) {
  const [shift, setShift] = useState<LookbookHeaderShift>(DEFAULT_LOOKBOOK_HEADER_SHIFT);
  const [shiftStatus, setShiftStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [shiftDirty, setShiftDirty] = useState(false);
  const [shiftEditorOpen, setShiftEditorOpen] = useState(false);
  const [activeTarget, setActiveTarget] = useState<LookbookHeaderTargetId>("logo");
  const shiftRef = useRef<LookbookHeaderShift>(DEFAULT_LOOKBOOK_HEADER_SHIFT);
  const shiftSavedRef = useRef<LookbookHeaderShift>(DEFAULT_LOOKBOOK_HEADER_SHIFT);
  const shiftTouchedRef = useRef(false);
  const [shiftOpenSnapshot, setShiftOpenSnapshot] = useState<LookbookHeaderShift | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/lookbook-header-shift")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Partial<LookbookHeaderShift> | null) => {
        if (cancelled || !data || shiftTouchedRef.current) return;
        const next = normalizeLookbookHeaderShift(data);
        shiftSavedRef.current = next;
        shiftRef.current = next;
        setShift(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (shiftEditorOpen) {
      setShiftOpenSnapshot({ ...shiftRef.current });
      return;
    }
    setShiftOpenSnapshot(null);
  }, [shiftEditorOpen]);

  const previewTuning = adminAdjust && shiftEditorOpen;
  const renderedShift = lookbookHeaderShiftForVitrine(shift, { previewTuning });

  function updateShiftX(key: LookbookHeaderTargetId, value: number) {
    const next = {
      ...shiftRef.current,
      [key]: clampLookbookHeaderShift(snapFooterColumnShiftAxis(value)),
    };
    shiftTouchedRef.current = true;
    shiftRef.current = next;
    setShift(next);
    setShiftDirty(true);
    setShiftStatus("idle");
  }

  function updateShiftY(key: LookbookHeaderTargetId, value: number) {
    const yKey = lookbookHeaderShiftYKey(key);
    const next = {
      ...shiftRef.current,
      [yKey]: clampLookbookHeaderShiftY(snapFooterColumnShiftAxis(value)),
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
    shiftRef.current = DEFAULT_LOOKBOOK_HEADER_SHIFT;
    setShift(DEFAULT_LOOKBOOK_HEADER_SHIFT);
    setShiftDirty(true);
    setShiftStatus("idle");
  }

  function revertShiftToOpen() {
    if (!shiftOpenSnapshot || shiftStatus === "saving") return;
    shiftTouchedRef.current = true;
    shiftRef.current = shiftOpenSnapshot;
    setShift(shiftOpenSnapshot);
    setShiftDirty(!lookbookHeaderShiftsEqual(shiftOpenSnapshot, shiftSavedRef.current));
    setShiftStatus("idle");
  }

  function saveShift() {
    if (!adminAdjust || shiftStatus === "saving" || !shiftDirty) return;
    setShiftStatus("saving");
    void fetch("/api/admin/shop/lookbook-header-shift", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(shiftRef.current),
    })
      .then(async (response) => {
        if (!response.ok) {
          setShiftStatus("error");
          return;
        }
        const payload = (await response.json()) as Partial<LookbookHeaderShift>;
        const saved = normalizeLookbookHeaderShift(payload);
        shiftTouchedRef.current = true;
        shiftSavedRef.current = saved;
        shiftRef.current = saved;
        setShift(saved);
        setShiftDirty(false);
        setShiftStatus("saved");
        setShiftEditorOpen(false);
      })
      .catch(() => setShiftStatus("error"));
  }

  const shiftModules = useMemo(
    () =>
      buildNumericSliderModules(LOOKBOOK_HEADER_TARGET_IDS, {
        labels: TARGET_LABELS,
        values: {
          eyebrow: shift.eyebrow,
          logo: shift.logo,
          subtitle: shift.subtitle,
        },
        min: LOOKBOOK_HEADER_SHIFT_SLIDER_MIN,
        max: LOOKBOOK_HEADER_SHIFT_SLIDER_MAX,
        step: LOOKBOOK_HEADER_SHIFT_SLIDER_STEP,
        onChange: updateShiftX,
        formatValueLabel: (_key, value, label) => `${label} · ${value}px`,
        formatAriaLabel: (_key, label) => `Décalage horizontal · ${label}`,
      }),
    [shift],
  );

  function shiftBlockStyle(id: LookbookHeaderTargetId) {
    const x = renderedShift[id];
    const y = renderedShift[lookbookHeaderShiftYKey(id)];
    return adminTuneShiftCssVars(x, y, 100);
  }

  return {
    shiftEditorOpen,
    setShiftEditorOpen,
    activeTarget,
    setActiveTarget,
    shiftModules,
    saveShift,
    resetShift,
    revertShiftToOpen,
    undoDisabled:
      !shiftOpenSnapshot || lookbookHeaderShiftsEqual(shift, shiftOpenSnapshot),
    shiftDirty,
    shiftStatus,
    shiftBlockStyle,
    secondarySlider: {
      value: shift[lookbookHeaderShiftYKey(activeTarget)],
      min: LOOKBOOK_HEADER_SHIFT_Y_MIN,
      max: LOOKBOOK_HEADER_SHIFT_Y_MAX,
      step: LOOKBOOK_HEADER_SHIFT_Y_STEP,
      valueLabel: `${TARGET_LABELS[activeTarget]} · vertical · ${shift[lookbookHeaderShiftYKey(activeTarget)]}px`,
      ariaLabel: `Décalage vertical · ${activeTarget}`,
      onChange: (value: number) => updateShiftY(activeTarget, value),
    },
  };
}
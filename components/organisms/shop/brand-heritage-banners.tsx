"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { SlidersHorizontal } from "lucide-react";
import type { Brand } from "@/lib/admin/types";
import {
  ADMIN_STOREFRONT_PENCIL_BTN_CLASS,
  AdminStorefrontCopyTrigger,
  AdminStorefrontSectionTools,
} from "@/components/molecules/shop/admin-storefront-copy-panel";
import { editorialBannerCopyFor } from "@/lib/shop-storefront-copy";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";
import { EDITORIAL_HERITAGE_BANNERS, type EditorialHeritageBannerDefinition } from "@/lib/editorial-sections";
import { cn } from "@/lib/utils";
import {
  clampEditorialBannerFocus,
  DEFAULT_EDITORIAL_BANNER_FOCUS,
  editorialBannerObjectPosition,
  RTS_TRIPTYCH_SIDE_RIGHT_FOCUS,
  type EditorialBannerFocus,
} from "@/lib/editorial-banner-focus";
import { FYMA_COPY_WIDTH_MAX, FYMA_COPY_WIDTH_MIN, fymaCopyBlockStyle } from "@/lib/editorial-fyma-copy-width";
import {
  FYMA_MEDIA_SCALE_MAX,
  FYMA_MEDIA_SCALE_MIN,
  fymaStageMediaStyle,
} from "@/lib/editorial-fyma-media-scale";
import {
  EDITORIAL_HEAD_LOGO_SCALE_MIN,
  editorialHeadLogoCssVars,
  editorialHeadLogoScaleLabel,
  editorialHeadLogoScaleMax,
} from "@/lib/editorial-heritage-head-logo-scale";
import { useEditorialBannerFocusMap } from "@/components/organisms/shop/hooks/use-editorial-banner-focus-map";
import { useEditorialFymaCopyWidth } from "@/components/organisms/shop/hooks/use-editorial-fyma-copy-width";
import { useEditorialFymaMediaScale } from "@/components/organisms/shop/hooks/use-editorial-fyma-media-scale";
import { useEditorialHeadLogoScale } from "@/components/organisms/shop/hooks/use-editorial-head-logo-scale";
import { useEditorialHeadTuneShiftX } from "@/components/organisms/shop/hooks/use-editorial-head-tune-shift-x";
import {
  EDITORIAL_HEAD_TUNE_SHIFT_X_MAX,
  EDITORIAL_HEAD_TUNE_SHIFT_X_MIN,
  EDITORIAL_HEAD_TUNE_SHIFT_X_STEP,
  EDITORIAL_HEAD_TUNE_SHIFT_Y_MAX,
  EDITORIAL_HEAD_TUNE_SHIFT_Y_MIN,
  EDITORIAL_HEAD_TUNE_SHIFT_Y_STEP,
  editorialHeadTuneShiftStyle,
  readEditorialHeadTuneShiftX,
  readEditorialHeadTuneShiftY,
  type EditorialHeadTuneShiftTarget,
} from "@/lib/editorial-heritage-head-tune-shift-x";
import { useEditorialRtsTriptychCenterShift } from "@/components/organisms/shop/hooks/use-editorial-rts-triptych-center-shift";
import {
  RTS_TRIPTYCH_BLOCK_IDS,
  RTS_TRIPTYCH_BLOCK_LABELS,
  RTS_TRIPTYCH_CENTER_SHIFT_MAX,
  RTS_TRIPTYCH_CENTER_SHIFT_MIN,
  clampRtsTriptychCenterShiftPx,
  rtsTriptychCenterShiftStyle,
  rtsTriptychShiftDeltaFromPointer,
  type RtsTriptychBlockId,
  type RtsTriptychBlockShifts,
} from "@/lib/editorial-rts-triptych-center-shift";
import { EDITORIAL_HERITAGE_HEAD_LOGOS } from "@/lib/catalog-brand-logos";
import { EDITORIAL_DISCOVER_CTA_BTN_CLASS } from "@/lib/editorial-storefront-ui";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import { useTranslation } from "@/hooks/use-translation";
import {
  BannerAdminSmartTunePanel,
  BannerAdminTunePanelBridge,
  adminTuneHostClass,
  type BannerAdminTuneModule,
  adminPickSurfaceClass,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import { AdminTuneAlignmentGuides } from "@/components/molecules/shop/admin-tune-alignment-guides";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";
import styles from "./brand-heritage-banners.module.css";

const FOCUS_DRAG_SENSITIVITY = 0.12;
const FOCUS_SAVE_DEBOUNCE_MS = 400;

type HeadTuneModuleId = "headLogo" | "fymaPhoto" | "fymaCopyWidth" | "previewCopy";
type FrameTuneModuleId = "focusX" | "focusY";
type EditorialBannerSmartScope = "layout" | "frame" | "triptych" | "textes";

function headTuneShiftTarget(
  bannerId: EditorialBannerId,
  target: HeadTuneModuleId,
): EditorialHeadTuneShiftTarget | null {
  if (target === "headLogo") return "headLogo";
  if (target === "previewCopy" && bannerId === "dingry") return "previewCopy";
  if (bannerId === "fyma" && target === "fymaPhoto") return "fymaPhoto";
  if (bannerId === "fyma" && target === "fymaCopyWidth") return "fymaCopyWidth";
  return null;
}

/** Curseur secondaire gauche / droite (curseur principal = taille ou largeur). */
function headTuneUsesSecondaryShiftX(bannerId: EditorialBannerId, target: HeadTuneModuleId): boolean {
  return headTuneShiftTarget(bannerId, target) === "headLogo" || bannerId === "fyma";
}

/** Curseur principal = décalage horizontal seul (pas de taille). */
function headTunePrimaryShiftOnly(target: HeadTuneModuleId): boolean {
  return target === "previewCopy";
}

type BrandHeritageBannersProps = {
  onDiscoverBrand: (brand: Brand) => void;
  /** Glisser le visuel pour cadrer (session admin uniquement). */
  adminAdjust?: boolean;
};

function HeritageBannerCard({
  def,
  onDiscoverBrand,
  adminAdjust,
  headLogoScale,
  fymaCopyWidthPercent,
  fymaMediaScalePercent,
  editorialSmartOpen,
  onToggleEditorialSmart,
  onHeadLogoScaleChange,
  onFymaCopyWidthChange,
  onFymaMediaScaleChange,
  headTuneShiftXMap,
  onHeadTuneShiftXChange,
  onHeadTuneShiftYChange,
  onSaveTuning,
  onResetTuning,
  tuningSaveDisabled,
  tuningSaving,
  rtsTriptychBlockShifts,
  onRtsTriptychBlockShiftChange,
  onSaveTriptychShift,
  onResetTriptychShift,
  triptychShiftSaveDisabled,
  triptychShiftSaving,
  focus,
  onFocusChange,
}: {
  def: EditorialHeritageBannerDefinition;
  onDiscoverBrand: (brand: Brand) => void;
  adminAdjust: boolean;
  focus: EditorialBannerFocus;
  onFocusChange: (next: EditorialBannerFocus) => void;
  headLogoScale: number;
  fymaCopyWidthPercent: number;
  fymaMediaScalePercent: number;
  editorialSmartOpen: boolean;
  onToggleEditorialSmart: () => void;
  onHeadLogoScaleChange: (value: number) => void;
  onFymaCopyWidthChange: (value: number) => void;
  onFymaMediaScaleChange: (value: number) => void;
  headTuneShiftXMap: Record<string, number>;
  onHeadTuneShiftXChange: (
    target: EditorialHeadTuneShiftTarget,
    value: number,
  ) => void;
  onHeadTuneShiftYChange: (
    target: EditorialHeadTuneShiftTarget,
    value: number,
  ) => void;
  onSaveTuning: () => Promise<boolean>;
  onResetTuning: () => void;
  tuningSaveDisabled: boolean;
  tuningSaving: boolean;
  rtsTriptychBlockShifts: RtsTriptychBlockShifts;
  onRtsTriptychBlockShiftChange: (id: RtsTriptychBlockId, value: number) => void;
  onSaveTriptychShift: () => void;
  onResetTriptychShift: () => void;
  triptychShiftSaveDisabled: boolean;
  triptychShiftSaving: boolean;
}) {
  const { t } = useTranslation();
  const { copy } = useShopStorefrontCopy();
  const editorial = editorialBannerCopyFor(copy, def.i18nKey);
  const isTriptych = def.mediaLayout === "triptych";
  const [src, setSrc] = useState(def.backgroundSrc);
  const [sideLeftSrc, setSideLeftSrc] = useState(def.sideSrcLeft ?? def.backgroundSrc);
  const [sideRightSrc, setSideRightSrc] = useState(def.sideSrcRight ?? def.backgroundSrc);
  const [smartScope, setSmartScope] = useState<EditorialBannerSmartScope>("layout");
  const [rtsShiftTarget, setRtsShiftTarget] = useState<RtsTriptychBlockId>("title");
  const [headTuneTarget, setHeadTuneTarget] = useState<HeadTuneModuleId>("headLogo");
  const [frameTuneTarget, setFrameTuneTarget] = useState<FrameTuneModuleId>("focusY");
  const [dragging, setDragging] = useState(false);
  const [triptychShiftDragging, setTriptychShiftDragging] = useState(false);
  const [focusStatus, setFocusStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dragRef = useRef<{ x: number; y: number; focus: EditorialBannerFocus } | null>(null);
  const triptychShiftDragRef = useRef<{
    y: number;
    shift: number;
    block: RtsTriptychBlockId;
  } | null>(null);
  const triptychCenterRef = useRef<HTMLDivElement>(null);
  const latestFocusRef = useRef(focus);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragTargetRef = useRef<HTMLDivElement>(null);
  const framingActive = adminAdjust && editorialSmartOpen && smartScope === "frame";
  const title = editorial.title;
  const titleLines = title.includes("\n") ? title.split("\n") : [title];
  const headLogo = EDITORIAL_HERITAGE_HEAD_LOGOS[def.i18nKey];
  const headLogoShiftX = readEditorialHeadTuneShiftX(headTuneShiftXMap, def.id, "headLogo");
  const headLogoShiftY = readEditorialHeadTuneShiftY(headTuneShiftXMap, def.id, "headLogo");
  const fymaPhotoShiftX =
    def.id === "fyma"
      ? readEditorialHeadTuneShiftX(headTuneShiftXMap, def.id, "fymaPhoto")
      : 0;
  const fymaPhotoShiftY =
    def.id === "fyma"
      ? readEditorialHeadTuneShiftY(headTuneShiftXMap, def.id, "fymaPhoto")
      : 0;
  const fymaCopyShiftX =
    def.id === "fyma"
      ? readEditorialHeadTuneShiftX(headTuneShiftXMap, def.id, "fymaCopyWidth")
      : 0;
  const fymaCopyShiftY =
    def.id === "fyma"
      ? readEditorialHeadTuneShiftY(headTuneShiftXMap, def.id, "fymaCopyWidth")
      : 0;
  const previewCopyShiftX =
    def.id === "dingry"
      ? readEditorialHeadTuneShiftX(headTuneShiftXMap, def.id, "previewCopy")
      : 0;
  const previewCopyShiftY =
    def.id === "dingry"
      ? readEditorialHeadTuneShiftY(headTuneShiftXMap, def.id, "previewCopy")
      : 0;
  const headLogoInlineStyle = useMemo(
    () =>
      ({
        ...editorialHeadLogoCssVars(def.id, headLogoScale),
        ...editorialHeadTuneShiftStyle(headLogoShiftX, headLogoShiftY),
      }) as CSSProperties,
    [def.id, headLogoScale, headLogoShiftX, headLogoShiftY],
  );
  const activeHeadTuneShiftTarget = headTuneShiftTarget(def.id, headTuneTarget);
  const activeHeadTuneShiftX = activeHeadTuneShiftTarget
    ? readEditorialHeadTuneShiftX(headTuneShiftXMap, def.id, activeHeadTuneShiftTarget)
    : 0;
  const activeHeadTuneShiftY = activeHeadTuneShiftTarget
    ? readEditorialHeadTuneShiftY(headTuneShiftXMap, def.id, activeHeadTuneShiftTarget)
    : 0;
  const isLeftPane = def.mediaLayout === "leftPane";
  const isRightPane = def.mediaLayout === "rightPane";
  const isFyma = def.id === "fyma";
  const isRtsTriptych = def.id === "rockTheStreet" && isTriptych;
  const triptychShiftPickMode =
    adminAdjust && isRtsTriptych && editorialSmartOpen && smartScope === "triptych";
  const [triptychCopyExpanded, setTriptychCopyExpanded] = useState(false);
  const pickTriptychBlock = useCallback(
    (blockId: RtsTriptychBlockId) => {
      if (!triptychShiftPickMode) return;
      setRtsShiftTarget(blockId);
    },
    [triptychShiftPickMode],
  );
  const headTunePickMode = adminAdjust && editorialSmartOpen && smartScope === "layout";
  const pickHeadModule = useCallback(
    (moduleId: HeadTuneModuleId) => {
      if (!headTunePickMode) return;
      setHeadTuneTarget(moduleId);
    },
    [headTunePickMode],
  );
  const triptychPickSurface = useCallback(
    (blockId: RtsTriptychBlockId, className: string) =>
      adminPickSurfaceClass(triptychShiftPickMode, rtsShiftTarget === blockId, className),
    [rtsShiftTarget, triptychShiftPickMode],
  );
  const headPickSurface = useCallback(
    (moduleId: HeadTuneModuleId, className: string) =>
      adminPickSurfaceClass(headTunePickMode, headTuneTarget === moduleId, className),
    [headTunePickMode, headTuneTarget],
  );

  const headTuneModules = useMemo((): BannerAdminTuneModule[] => {
    const modules: BannerAdminTuneModule[] = [
      {
        id: "headLogo",
        label: "Logo",
        value: headLogoScale,
        min: EDITORIAL_HEAD_LOGO_SCALE_MIN,
        max: editorialHeadLogoScaleMax(def.id),
        valueLabel: `${editorialHeadLogoScaleLabel(def.id)} · logo · ${headLogoScale}%`,
        onChange: onHeadLogoScaleChange,
        ariaLabel: `Taille logo ${headLogo.label}`,
      },
    ];
    if (isFyma) {
      modules.push(
        {
          id: "fymaPhoto",
          label: "Photo",
          value: fymaMediaScalePercent,
          min: FYMA_MEDIA_SCALE_MIN,
          max: FYMA_MEDIA_SCALE_MAX,
          valueLabel: `FYMA · photo · ${fymaMediaScalePercent}%`,
          onChange: onFymaMediaScaleChange,
          ariaLabel: "Taille photo principale FYMA",
        },
        {
          id: "fymaCopyWidth",
          label: "Texte",
          value: fymaCopyWidthPercent,
          min: FYMA_COPY_WIDTH_MIN,
          max: FYMA_COPY_WIDTH_MAX,
          valueLabel: `FYMA · largeur texte · ${fymaCopyWidthPercent}%`,
          onChange: onFymaCopyWidthChange,
          ariaLabel: "Largeur bloc texte FYMA",
        },
      );
    }
    if (def.id === "dingry") {
      modules.push({
        id: "previewCopy",
        label: "Texte",
        value: previewCopyShiftX,
        min: EDITORIAL_HEAD_TUNE_SHIFT_X_MIN,
        max: EDITORIAL_HEAD_TUNE_SHIFT_X_MAX,
        step: EDITORIAL_HEAD_TUNE_SHIFT_X_STEP,
        valueLabel: `DINGRY · texte · gauche / droite · ${previewCopyShiftX}px`,
        onChange: (value) => onHeadTuneShiftXChange("previewCopy", value),
        ariaLabel: "Décalage horizontal du bloc texte DINGRY",
      });
    }
    return modules;
  }, [
    def.id,
    fymaCopyWidthPercent,
    fymaMediaScalePercent,
    headLogo.label,
    headLogoScale,
    isFyma,
    onFymaCopyWidthChange,
    onFymaMediaScaleChange,
    onHeadLogoScaleChange,
    onHeadTuneShiftXChange,
    previewCopyShiftX,
  ]);

  const triptychShiftModules = useMemo((): BannerAdminTuneModule[] => {
    if (!isRtsTriptych) return [];
    return RTS_TRIPTYCH_BLOCK_IDS.filter((blockId) => blockId !== "symbol").map((blockId) => {
      const shift = rtsTriptychBlockShifts[blockId];
      return {
        id: blockId,
        label: RTS_TRIPTYCH_BLOCK_LABELS[blockId],
        value: shift,
        min: RTS_TRIPTYCH_CENTER_SHIFT_MIN,
        max: RTS_TRIPTYCH_CENTER_SHIFT_MAX,
        step: 1,
        valueLabel: `${RTS_TRIPTYCH_BLOCK_LABELS[blockId]} · ${shift > 0 ? "+" : ""}${shift}% h`,
        onChange: (value: number) => onRtsTriptychBlockShiftChange(blockId, value),
        ariaLabel: `Décalage ${RTS_TRIPTYCH_BLOCK_LABELS[blockId]}`,
      };
    });
  }, [isRtsTriptych, onRtsTriptychBlockShiftChange, rtsTriptychBlockShifts]);

  useEffect(() => {
    if (editorialSmartOpen) setHeadTuneTarget("headLogo");
  }, [def.id, editorialSmartOpen]);

  useEffect(() => {
    if (editorialSmartOpen) setSmartScope("layout");
  }, [def.id, editorialSmartOpen]);

  useEffect(() => {
    setTriptychCopyExpanded(false);
  }, [def.id, editorial.bodyRight]);
  const isPhotoFullBleed = Boolean(def.photoFullBleed);
  const veilClass = isLeftPane
      ? styles.previewVeilLeftPane
      : isRightPane
        ? styles.previewVeilRightPane
        : styles.previewVeil;
  const mediaClass = [
    styles.previewMedia,
    def.mediaFit === "contain" ? styles.previewMediaContain : undefined,
    isLeftPane ? styles.previewMediaLeftPane : undefined,
    isRightPane && !isPhotoFullBleed ? styles.previewMediaRightPane : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const objectPosition = editorialBannerObjectPosition(focus);
  const previewMediaObjectPosition =
    def.mediaFit === "contain" && isLeftPane && !framingActive
      ? "center center"
      : objectPosition;
  const triptychRightObjectPosition = editorialBannerObjectPosition(
    framingActive ? focus : RTS_TRIPTYCH_SIDE_RIGHT_FOCUS,
  );

  useEffect(() => {
    latestFocusRef.current = focus;
  }, [focus]);

  const saveFocus = useCallback(
    (next: EditorialBannerFocus) => {
      if (!adminAdjust) return;
      latestFocusRef.current = next;
      setFocusStatus("saving");
      void fetch("/api/admin/shop/editorial-banner-focus", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ banner: def.id, x: next.x, y: next.y }),
      })
        .then((response) => {
          if (!response.ok) {
            setFocusStatus("error");
            return;
          }
          setFocusStatus("saved");
        })
        .catch(() => setFocusStatus("error"));
    },
    [adminAdjust, def.id],
  );

  const scheduleSaveFocus = useCallback(
    (next: EditorialBannerFocus) => {
      latestFocusRef.current = next;
      if (!adminAdjust) return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null;
        saveFocus(next);
      }, FOCUS_SAVE_DEBOUNCE_MS);
    },
    [adminAdjust, saveFocus],
  );

  const frameTuneModules = useMemo((): BannerAdminTuneModule[] => {
    const pushFocus = (axis: "x" | "y", value: number) => {
      const next = {
        ...latestFocusRef.current,
        [axis]: clampEditorialBannerFocus(value),
      };
      latestFocusRef.current = next;
      onFocusChange(next);
      scheduleSaveFocus(next);
    };
    return [
      {
        id: "focusX",
        label: "Horiz.",
        value: focus.x,
        min: 0,
        max: 100,
        step: 1,
        valueLabel: `Cadrage · X · ${focus.x} %`,
        onChange: (value: number) => pushFocus("x", value),
        ariaLabel: "Cadrage horizontal du visuel",
      },
      {
        id: "focusY",
        label: "Vert.",
        value: focus.y,
        min: 0,
        max: 100,
        step: 1,
        valueLabel: `Cadrage · Y · ${focus.y} %`,
        onChange: (value: number) => pushFocus("y", value),
        ariaLabel: "Cadrage vertical du visuel",
      },
    ];
  }, [focus.x, focus.y, onFocusChange, scheduleSaveFocus]);

  useEffect(
    () => () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    },
    [],
  );

  const onImgError = useCallback(() => {
    if (src !== def.backgroundFallback) setSrc(def.backgroundFallback);
  }, [def.backgroundFallback, src]);

  const onSideLeftError = useCallback(() => {
    if (sideLeftSrc !== def.backgroundFallback) setSideLeftSrc(def.backgroundFallback);
  }, [def.backgroundFallback, sideLeftSrc]);

  const onSideRightError = useCallback(() => {
    const fallback = def.sideSrcRight ?? def.backgroundFallback;
    if (sideRightSrc !== fallback) setSideRightSrc(fallback);
  }, [def.backgroundFallback, def.sideSrcRight, sideRightSrc]);

  const onCta = useCallback(() => {
    onDiscoverBrand(def.brand);
  }, [def.brand, onDiscoverBrand]);

  const onDragPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!framingActive || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = { x: event.clientX, y: event.clientY, focus: { ...latestFocusRef.current } };
      setDragging(true);
    },
    [framingActive],
  );

  useEffect(() => {
    if (!dragging) return;

    const onWindowMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const deltaX = event.clientX - drag.x;
      const deltaY = event.clientY - drag.y;
      const next = {
        x: clampEditorialBannerFocus(drag.focus.x - deltaX * FOCUS_DRAG_SENSITIVITY),
        y: clampEditorialBannerFocus(drag.focus.y - deltaY * FOCUS_DRAG_SENSITIVITY),
      };
      latestFocusRef.current = next;
      onFocusChange(next);
      scheduleSaveFocus(next);
    };

    const onWindowUp = (event: PointerEvent) => {
      const hadDrag = Boolean(dragRef.current);
      dragRef.current = null;
      setDragging(false);
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (dragTargetRef.current?.hasPointerCapture(event.pointerId)) {
        dragTargetRef.current.releasePointerCapture(event.pointerId);
      }
      if (hadDrag && adminAdjust) {
        saveFocus(latestFocusRef.current);
      }
    };

    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    return () => {
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  }, [adminAdjust, dragging, onFocusChange, saveFocus, scheduleSaveFocus]);

  const onTriptychBlockPointerDown = useCallback(
    (blockId: RtsTriptychBlockId) => (event: ReactPointerEvent<HTMLElement>) => {
      if (!triptychShiftPickMode || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      pickTriptychBlock(blockId);
      triptychShiftDragRef.current = {
        y: event.clientY,
        shift: rtsTriptychBlockShifts[blockId],
        block: blockId,
      };
      setTriptychShiftDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [pickTriptychBlock, rtsTriptychBlockShifts, triptychShiftPickMode],
  );

  useEffect(() => {
    if (!triptychShiftDragging) return;

    const onWindowMove = (event: PointerEvent) => {
      const drag = triptychShiftDragRef.current;
      if (!drag) return;
      const centerHeight = triptychCenterRef.current?.getBoundingClientRect().height ?? 0;
      const deltaY = event.clientY - drag.y;
      const deltaPct = rtsTriptychShiftDeltaFromPointer(deltaY, centerHeight);
      const next = clampRtsTriptychCenterShiftPx(drag.shift + deltaPct);
      onRtsTriptychBlockShiftChange(drag.block, next);
    };

    const onWindowUp = (event: PointerEvent) => {
      const drag = triptychShiftDragRef.current;
      if (drag) {
        const current = rtsTriptychBlockShifts[drag.block];
        const snapped = snapAdminTuneAxis(current, 0, 4);
        if (snapped !== current) onRtsTriptychBlockShiftChange(drag.block, snapped);
      }
      const target = event.target;
      if (target instanceof Element && "releasePointerCapture" in target) {
        try {
          (target as HTMLElement).releasePointerCapture(event.pointerId);
        } catch {
          /* capture déjà relâchée */
        }
      }
      triptychShiftDragRef.current = null;
      setTriptychShiftDragging(false);
    };

    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    return () => {
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  }, [onRtsTriptychBlockShiftChange, rtsTriptychBlockShifts, triptychShiftDragging]);

  const headAdminActions = adminAdjust ? (
    <AdminStorefrontSectionTools>
      <button
        type="button"
        className={ADMIN_STOREFRONT_PENCIL_BTN_CLASS}
        aria-label={`Réglages smart du bandeau ${headLogo.label}`}
        aria-pressed={editorialSmartOpen}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onToggleEditorialSmart();
        }}
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
    </AdminStorefrontSectionTools>
  ) : null;

  const embedEditorialCardHead = isRtsTriptych || def.id === "dingry";

  const smartScopeTabs = useMemo(() => {
    const tabs = [
      { id: "layout", label: "Mise en page" },
      { id: "frame", label: "Cadrage" },
      ...(isRtsTriptych ? [{ id: "triptych", label: "Triptych" }] : []),
      { id: "textes", label: "Textes" },
    ];
    return tabs;
  }, [isRtsTriptych]);

  const tuneBridgeOpen = adminAdjust && editorialSmartOpen;

  const adminTuneHostModifier = triptychShiftPickMode
    ? "dingry-admin-tune-host--rts-shift-pick"
    : headTunePickMode
      ? "dingry-admin-tune-host--head-tune-pick"
      : framingActive
        ? "dingry-admin-tune-host--frame-pick"
        : undefined;

  const editorialTuneGuides = useMemo(() => {
    if (!adminAdjust || !editorialSmartOpen) return null;
    if (smartScope === "layout") {
      if (headTuneTarget === "headLogo") {
        return {
          horizontal: {
            value: headLogoScale,
            snapTo: 100,
            label: "logo · 100 %",
          },
          vertical: {
            value: headLogoShiftY,
            snapTo: 0,
            label: "logo · centre",
          },
        };
      }
      if (headTuneTarget === "fymaPhoto") {
        return {
          horizontal: {
            value: fymaMediaScalePercent,
            snapTo: 100,
            label: "photo · 100 %",
          },
          vertical: {
            value: fymaPhotoShiftY,
            snapTo: 0,
            label: "photo · centre",
          },
        };
      }
      if (headTuneTarget === "fymaCopyWidth") {
        return {
          horizontal: {
            value: fymaCopyWidthPercent,
            snapTo: 100,
            label: "texte · 100 %",
          },
          vertical: {
            value: fymaCopyShiftY,
            snapTo: 0,
            label: "texte · centre",
          },
        };
      }
      if (headTuneTarget === "previewCopy") {
        return {
          horizontal: {
            value: previewCopyShiftX,
            snapTo: 0,
            label: "texte · centre",
          },
          vertical: {
            value: previewCopyShiftY,
            snapTo: 0,
            label: "texte · centre",
          },
        };
      }
    }
    if (smartScope === "frame") {
      return {
        horizontal: { value: focus.x, snapTo: 50, label: "cadrage · 50 %" },
        vertical: { value: focus.y, snapTo: 50, label: "cadrage · 50 %" },
      };
    }
    if (smartScope === "triptych" && isRtsTriptych) {
      return {
        vertical: {
          value: rtsTriptychBlockShifts[rtsShiftTarget],
          snapTo: 0,
          label: "centre · 0 %",
        },
      };
    }
    return null;
  }, [
    adminAdjust,
    editorialSmartOpen,
    focus.x,
    focus.y,
    fymaCopyWidthPercent,
    fymaMediaScalePercent,
    fymaCopyShiftY,
    fymaPhotoShiftY,
    headLogoScale,
    headLogoShiftY,
    headTuneTarget,
    previewCopyShiftX,
    previewCopyShiftY,
    isRtsTriptych,
    rtsShiftTarget,
    rtsTriptychBlockShifts,
    smartScope,
  ]);

  const smartPanelModules =
    smartScope === "layout"
      ? headTuneModules
      : smartScope === "frame"
        ? frameTuneModules
        : smartScope === "triptych"
          ? triptychShiftModules
          : [];

  const smartPanelActiveId =
    smartScope === "layout"
      ? headTuneTarget
      : smartScope === "frame"
        ? frameTuneTarget
        : smartScope === "triptych"
          ? rtsShiftTarget
          : "";

  const smartPanelOnSelect = (id: string) => {
    if (smartScope === "layout") setHeadTuneTarget(id as HeadTuneModuleId);
    else if (smartScope === "frame") setFrameTuneTarget(id as FrameTuneModuleId);
    else if (smartScope === "triptych") setRtsShiftTarget(id as RtsTriptychBlockId);
  };

  const smartPanelHint =
    smartScope === "layout"
      ? "Choisis logo, photo ou texte. Taille en haut · gauche / droite et haut / bas pour la position. Contour doré = sélection."
      : smartScope === "frame"
        ? "Glisse sur la photo pour recadrer. Les changements s’enregistrent tout seuls."
        : smartScope === "triptych"
          ? "Touche un bloc sur le bandeau et glisse-le, ou utilise le curseur en secours."
          : "Ouvre l’éditeur pour changer les textes du bandeau.";

  const smartPanelSaveDisabled =
    smartScope === "layout"
      ? tuningSaveDisabled
      : smartScope === "frame"
        ? true
        : smartScope === "triptych"
          ? triptychShiftSaveDisabled
          : true;

  const smartPanelSaving =
    smartScope === "layout" ? tuningSaving : smartScope === "triptych" ? triptychShiftSaving : false;

  const smartPanelOnSave = async () => {
    if (smartScope === "layout") {
      const saved = await onSaveTuning();
      if (saved) onToggleEditorialSmart();
      return;
    }
    if (smartScope === "triptych") {
      onSaveTriptychShift();
      return;
    }
    saveFocus(latestFocusRef.current);
  };

  const smartPanelOnClose = async () => {
    if (smartScope === "layout" && !tuningSaveDisabled) {
      const saved = await onSaveTuning();
      if (!saved) return;
    }
    onToggleEditorialSmart();
  };

  const smartPanelOnReset = () => {
    if (smartScope === "layout") {
      onResetTuning();
      return;
    }
    if (smartScope === "triptych") {
      onResetTriptychShift();
      return;
    }
    if (smartScope === "frame") {
      const defaults = DEFAULT_EDITORIAL_BANNER_FOCUS[def.id];
      latestFocusRef.current = defaults;
      onFocusChange(defaults);
      saveFocus(defaults);
    }
  };

  const headTuneShiftPanelSliders = useMemo(() => {
    if (smartScope !== "layout" || !activeHeadTuneShiftTarget) {
      return {
        primaryNudgeMode: "value" as const,
        secondarySlider: undefined,
        secondaryNudgeMode: "gaucheDroite" as const,
        tertiarySlider: undefined,
        tertiaryNudgeMode: "hautBas" as const,
      };
    }
    const zoneLabel = headTuneModules.find((module) => module.id === headTuneTarget)?.label ?? "Zone";
    const shiftYSlider = {
      value: activeHeadTuneShiftY,
      min: EDITORIAL_HEAD_TUNE_SHIFT_Y_MIN,
      max: EDITORIAL_HEAD_TUNE_SHIFT_Y_MAX,
      step: EDITORIAL_HEAD_TUNE_SHIFT_Y_STEP,
      valueLabel: `${zoneLabel} · haut / bas · ${activeHeadTuneShiftY}px`,
      ariaLabel: "Décalage vertical haut ou bas",
      onChange: (value: number) => onHeadTuneShiftYChange(activeHeadTuneShiftTarget, value),
    };
    const shiftXSlider = {
      value: activeHeadTuneShiftX,
      min: EDITORIAL_HEAD_TUNE_SHIFT_X_MIN,
      max: EDITORIAL_HEAD_TUNE_SHIFT_X_MAX,
      step: EDITORIAL_HEAD_TUNE_SHIFT_X_STEP,
      valueLabel: `${zoneLabel} · gauche / droite · ${activeHeadTuneShiftX}px`,
      ariaLabel: "Décalage horizontal gauche ou droite",
      onChange: (value: number) => onHeadTuneShiftXChange(activeHeadTuneShiftTarget, value),
    };
    if (headTunePrimaryShiftOnly(headTuneTarget)) {
      return {
        primaryNudgeMode: "gaucheDroite" as const,
        secondarySlider: shiftYSlider,
        secondaryNudgeMode: "hautBas" as const,
        tertiarySlider: undefined,
        tertiaryNudgeMode: "hautBas" as const,
      };
    }
    if (headTuneUsesSecondaryShiftX(def.id, headTuneTarget)) {
      return {
        primaryNudgeMode: "value" as const,
        secondarySlider: shiftXSlider,
        secondaryNudgeMode: "gaucheDroite" as const,
        tertiarySlider: shiftYSlider,
        tertiaryNudgeMode: "hautBas" as const,
      };
    }
    return {
      primaryNudgeMode: "value" as const,
      secondarySlider: undefined,
      secondaryNudgeMode: "gaucheDroite" as const,
      tertiarySlider: undefined,
      tertiaryNudgeMode: "hautBas" as const,
    };
  }, [
    activeHeadTuneShiftTarget,
    activeHeadTuneShiftX,
    activeHeadTuneShiftY,
    def.id,
    headTuneModules,
    headTuneTarget,
    onHeadTuneShiftXChange,
    onHeadTuneShiftYChange,
    smartScope,
  ]);

  return (
    <div
      className={adminTuneHostClass(Boolean(tuneBridgeOpen), "relative", adminTuneHostModifier, {
        floatingPanel: true,
      })}
    >
      {editorialTuneGuides ? (
        <AdminTuneAlignmentGuides
          className="dingry-editorial-tune-guides"
          {...editorialTuneGuides}
        />
      ) : null}
      {isPhotoFullBleed || embedEditorialCardHead ? null : (
      <div
        className={cn(
          styles.bannerHead,
          def.headerLeadRail ? styles.bannerHeadWithRail : undefined,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- wordmarks marque validés */}
        <img
          src={headLogo.src}
          alt={headLogo.label}
          className={headPickSurface(
            "headLogo",
            cn(styles.bannerBrandLogo, styles.bannerBrandLogoScaled) ?? "",
          )}
          style={headLogoInlineStyle}
          decoding="async"
          onClick={() => pickHeadModule("headLogo")}
        />
        {def.headerLeadRail ? (
          <div className={styles.bannerHeadRail}>
            <span className={styles.bannerHeadRule} aria-hidden />
            <p className={`${styles.bannerHeadLead} gold-text`}>{editorial.lead}</p>
            <span className={styles.bannerHeadRule} aria-hidden />
          </div>
        ) : null}
        {headAdminActions}
      </div>
      )}

      {framingActive ? (
        <p className={styles.focusHint}>
          {t("editorialBanners.adminDragHint")} ({focus.x}% · {focus.y}%)
          {focusStatus === "saving"
            ? " · Enregistrement…"
            : focusStatus === "saved"
              ? " · Enregistré"
              : focusStatus === "error"
                ? " · Erreur"
                : null}
        </p>
      ) : null}

      <article
        className={[
          styles.previewCard ?? "",
          isTriptych ? styles.previewCardRts ?? "" : "",
          isPhotoFullBleed ? styles.previewCardFymaFull ?? "" : "",
          framingActive ? styles.previewCardFraming ?? "" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-labelledby={`${def.id}-banner-title`}
      >
        {isTriptych ? (
          <div className={isRtsTriptych ? styles.rtsStage : undefined}>
            {isRtsTriptych ? (
              <div className={styles.rtsStageTop}>
                {/* eslint-disable-next-line @next/next/no-img-element -- wordmarks marque validés */}
                <img
                  src={headLogo.src}
                  alt={headLogo.label}
                  className={headPickSurface(
                    "headLogo",
                    cn(styles.bannerBrandLogo, styles.fymaStageLogo, styles.rtsStageTopLogo) ?? "",
                  )}
                  style={headLogoInlineStyle}
                  decoding="async"
                  onClick={() => pickHeadModule("headLogo")}
                />
                {def.headerLeadRail ? (
                  <div className={cn(styles.bannerHeadRail, styles.rtsStageTopRail)}>
                    <span className={styles.bannerHeadRule} aria-hidden />
                    <p className={cn(styles.bannerHeadLead, "dingry-rts-rail-lead", "gold-text")}>
                      {editorial.lead}
                    </p>
                    <span className={styles.bannerHeadRule} aria-hidden />
                  </div>
                ) : null}
                {headAdminActions ? (
                  <div className={cn(styles.rtsStageTopActions, styles.editorialCardHeadActions)}>
                    {headAdminActions}
                  </div>
                ) : null}
              </div>
            ) : null}
            <div
              className={cn(styles.triptychGrid, isRtsTriptych ? styles.rtsStageTriptych : undefined)}
            >
            <div className={cn(styles.triptychSide, styles.triptychSideLeft)}>
              {/* eslint-disable-next-line @next/next/no-img-element -- URLs locales / R2 */}
              <img
                src={sideLeftSrc}
                alt=""
                aria-hidden
                className={styles.triptychSideMedia}
                style={{ objectPosition }}
                loading="lazy"
                decoding="async"
                onError={onSideLeftError}
              />
              {framingActive ? (
                <>
                  <span
                    className={styles.focusMarker}
                    style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
                    aria-hidden
                  />
                  <div
                    ref={dragTargetRef}
                    role="presentation"
                    className={`${styles.triptychDragTarget ?? ""} ${dragging ? styles.mediaDragTargetActive ?? "" : ""}`}
                    onPointerDown={onDragPointerDown}
                    aria-hidden
                  />
                </>
              ) : null}
            </div>
            <div
              ref={triptychCenterRef}
              className={styles.triptychCenter}
              data-admin-rts-shift-pick={triptychShiftPickMode ? "true" : undefined}
              data-admin-rts-shift-drag={triptychShiftDragging ? "true" : undefined}
              style={
                isRtsTriptych
                  ? (rtsTriptychCenterShiftStyle(rtsTriptychBlockShifts) as CSSProperties)
                  : undefined
              }
            >
              {isRtsTriptych ? (
                <div
                  className={triptychPickSurface(
                    "symbol",
                    cn(styles.triptychBrandStack, styles.triptychBrandStackWordmarkOnly) ?? "",
                  )}
                  onClick={() => pickTriptychBlock("symbol")}
                  onPointerDown={onTriptychBlockPointerDown("symbol")}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") pickTriptychBlock("symbol");
                  }}
                  role={triptychShiftPickMode ? "button" : undefined}
                  tabIndex={triptychShiftPickMode ? 0 : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={headLogo.src}
                    alt={headLogo.label}
                    className={cn(styles.triptychWordmark, styles.triptychWordmarkSolo)}
                    style={headLogoInlineStyle}
                    decoding="async"
                  />
                </div>
              ) : def.centerSymbolSrc ? (
                <div
                  className={triptychPickSurface("symbol", styles.triptychBrandStack ?? "")}
                  onClick={() => pickTriptychBlock("symbol")}
                  onPointerDown={onTriptychBlockPointerDown("symbol")}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") pickTriptychBlock("symbol");
                  }}
                  role={triptychShiftPickMode ? "button" : undefined}
                  tabIndex={triptychShiftPickMode ? 0 : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={def.centerSymbolSrc}
                    alt=""
                    className={styles.triptychSymbol ?? ""}
                    decoding="async"
                    aria-hidden
                  />
                </div>
              ) : null}
              <h2
                id={`${def.id}-banner-title`}
                className={triptychPickSurface(
                  "title",
                  cn(
                    styles.triptychTitle,
                    isRtsTriptych ? styles.triptychTitleRts : undefined,
                    "gold-text",
                  ),
                )}
                onClick={() => pickTriptychBlock("title")}
                onPointerDown={onTriptychBlockPointerDown("title")}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") pickTriptychBlock("title");
                }}
                role={triptychShiftPickMode ? "button" : undefined}
                tabIndex={triptychShiftPickMode ? 0 : undefined}
              >
                {titleLines[0]}
                {titleLines.length > 1 ? (
                  <>
                    <br />
                    <span className={styles.triptychTitleLine}>{titleLines.slice(1).join(" ")}</span>
                  </>
                ) : null}
              </h2>
              <div
                className={triptychPickSurface(
                  "copy",
                  cn(styles.triptychCopy, isRtsTriptych ? "dingry-rts-triptych-copy" : undefined) ?? "",
                )}
                onClick={() => pickTriptychBlock("copy")}
                onPointerDown={onTriptychBlockPointerDown("copy")}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") pickTriptychBlock("copy");
                }}
                role={triptychShiftPickMode ? "button" : undefined}
                tabIndex={triptychShiftPickMode ? 0 : undefined}
              >
                {editorial.hookLeft.trim() ? (
                  <p className={styles.triptychBody}>{editorial.hookLeft}</p>
                ) : null}
                <div className={styles.triptychBodyClampHost}>
                  <p
                    className={styles.triptychBody}
                    data-triptych-collapsible={isRtsTriptych ? "true" : undefined}
                    data-expanded={isRtsTriptych && triptychCopyExpanded ? "true" : undefined}
                  >
                    {editorial.bodyRight}
                  </p>
                  {isRtsTriptych ? (
                    <button
                      type="button"
                      className={styles.triptychReadMore}
                      aria-expanded={triptychCopyExpanded}
                      onClick={(event) => {
                        event.stopPropagation();
                        setTriptychCopyExpanded((open) => !open);
                      }}
                    >
                      {triptychCopyExpanded
                        ? t("editorialBanners.readLess")
                        : t("editorialBanners.readMore")}
                      <span className={styles.triptychReadMoreChevron} aria-hidden />
                    </button>
                  ) : null}
                </div>
              </div>
              <div
                className={triptychPickSurface("cta", styles.triptychCtaRow ?? "")}
                onClick={() => pickTriptychBlock("cta")}
                onPointerDown={onTriptychBlockPointerDown("cta")}
              >
                <button
                  type="button"
                  className={EDITORIAL_DISCOVER_CTA_BTN_CLASS}
                  onClick={(event) => {
                    if (triptychShiftPickMode) {
                      event.preventDefault();
                      event.stopPropagation();
                      pickTriptychBlock("cta");
                      return;
                    }
                    onCta();
                  }}
                >
                  <span className="gold-text">{t("editorialBanners.discoverCta")}</span>
                </button>
              </div>
            </div>
            <div className={cn(styles.triptychSide, styles.triptychSideRight)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sideRightSrc}
                alt=""
                aria-hidden
                className={styles.triptychSideMedia}
                style={{
                  objectPosition: isRtsTriptych ? triptychRightObjectPosition : objectPosition,
                }}
                loading="lazy"
                decoding="async"
                onError={onSideRightError}
              />
            </div>
            </div>
          </div>
        ) : isPhotoFullBleed ? (
          <div className={styles.fymaStage}>
            {/* eslint-disable-next-line @next/next/no-img-element -- wordmark marque validé */}
            <img
              src={headLogo.src}
              alt={headLogo.label}
              className={headPickSurface(
                "headLogo",
                cn(styles.bannerBrandLogo, styles.fymaStageLogo) ?? "",
              )}
              style={headLogoInlineStyle}
              decoding="async"
              onClick={() => pickHeadModule("headLogo")}
            />
            <div className={styles.fymaStageRail}>
              {def.headerLeadRail ? (
                <div className={styles.bannerHeadRail}>
                  <span className={styles.bannerHeadRule} aria-hidden />
                  <p className={`${styles.bannerHeadLead} gold-text`}>{editorial.lead}</p>
                  <span className={styles.bannerHeadRule} aria-hidden />
                </div>
              ) : null}
              {headAdminActions}
            </div>
            <div className={styles.fymaStageCopy}>
              <h2 id={`${def.id}-banner-title`} className={styles.srOnly}>
                {title}
              </h2>
              <div
                className={headPickSurface("fymaCopyWidth", styles.fymaCopyBlock ?? "")}
                style={
                  isFyma
                    ? ({
                        ...fymaCopyBlockStyle(fymaCopyWidthPercent),
                        ...editorialHeadTuneShiftStyle(fymaCopyShiftX, fymaCopyShiftY),
                      } as CSSProperties)
                    : undefined
                }
                onClick={() => pickHeadModule("fymaCopyWidth")}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") pickHeadModule("fymaCopyWidth");
                }}
                role={headTunePickMode ? "button" : undefined}
                tabIndex={headTunePickMode ? 0 : undefined}
              >
                <p className={styles.previewManifest}>{editorial.bodyRight}</p>
                <p className={`${styles.previewSignOff} ${styles.previewSignOffFyma}`}>
                  {editorial.bodySignOff}
                </p>
              </div>
              <div className={styles.ctaRow}>
                <button
                  type="button"
                  className={EDITORIAL_DISCOVER_CTA_BTN_CLASS}
                  onClick={onCta}
                >
                  <span className="gold-text">{t("editorialBanners.discoverCta")}</span>
                </button>
              </div>
            </div>
            <div
              className={headPickSurface("fymaPhoto", styles.fymaStageMedia ?? "")}
              style={
                isFyma
                  ? ({
                      ...fymaStageMediaStyle(fymaMediaScalePercent),
                      ...editorialHeadTuneShiftStyle(fymaPhotoShiftX, fymaPhotoShiftY),
                    } as CSSProperties)
                  : undefined
              }
              onClick={() => pickHeadModule("fymaPhoto")}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") pickHeadModule("fymaPhoto");
              }}
              role={headTunePickMode ? "button" : undefined}
              tabIndex={headTunePickMode ? 0 : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- URLs locales / R2 */}
              <img
                src={src}
                alt=""
                aria-hidden
                className={cn(styles.fymaStageMediaImg, styles.fymaStageMediaImgFraming)}
                style={{ objectPosition }}
                loading="lazy"
                decoding="async"
                onError={onImgError}
              />
              {framingActive ? (
                <>
                  <span
                    className={styles.focusMarker}
                    style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
                    aria-hidden
                  />
                  <div
                    ref={dragTargetRef}
                    role="presentation"
                    className={`${styles.fymaStageDrag ?? ""} ${dragging ? styles.mediaDragTargetActive ?? "" : ""}`}
                    onPointerDown={onDragPointerDown}
                    aria-hidden
                  />
                </>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            {def.id === "dingry" ? (
              <div className={cn(styles.editorialCardHead, styles.rtsStageTop)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- wordmarks marque validés */}
                <img
                  src={headLogo.src}
                  alt={headLogo.label}
                  className={headPickSurface(
                    "headLogo",
                    cn(styles.bannerBrandLogo, styles.fymaStageLogo, styles.rtsStageTopLogo) ?? "",
                  )}
                  style={headLogoInlineStyle}
                  decoding="async"
                  onClick={() => pickHeadModule("headLogo")}
                />
                {headAdminActions ? (
                  <div className={cn(styles.rtsStageTopActions, styles.editorialCardHeadActions)}>
                    {headAdminActions}
                  </div>
                ) : null}
              </div>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element -- URLs locales / R2 */}
            <img
              src={src}
              alt=""
              aria-hidden
              className={mediaClass}
              style={{ objectPosition: previewMediaObjectPosition }}
              loading="lazy"
              decoding="async"
              onError={onImgError}
            />
            <div className={`${veilClass ?? ""} ${framingActive ? styles.previewVeilFraming ?? "" : ""}`} aria-hidden />
            {framingActive ? (
              <>
                <span
                  className={styles.focusMarker}
                  style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
                  aria-hidden
                />
                <div
                  ref={dragTargetRef}
                  role="presentation"
                  className={`${styles.mediaDragTarget ?? ""} ${dragging ? styles.mediaDragTargetActive ?? "" : ""}`}
                  onPointerDown={onDragPointerDown}
                  aria-hidden
                />
              </>
            ) : null}
            {def.logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={def.logoSrc} alt="" className={styles.logoOverlay ?? ""} decoding="async" aria-hidden />
            ) : null}
            {def.hideLeftTitle || isRightPane ? (
              <h2 id={`${def.id}-banner-title`} className={styles.srOnly}>
                {title}
              </h2>
            ) : null}
            <div
              className={[
                styles.previewGrid,
                isRightPane ? styles.previewGridRightPane : undefined,
                def.leadOnRightColumn && !isRightPane ? styles.previewGridSingleRight : undefined,
                framingActive ? styles.previewGridFraming : undefined,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {isRightPane ? (
                <div className={[styles.previewCol, styles.previewColFymaText].join(" ")}>
                  <div
                    className={styles.fymaCopyBlock}
                    style={
                      isFyma
                        ? ({
                            ...fymaCopyBlockStyle(fymaCopyWidthPercent),
                            ...editorialHeadTuneShiftStyle(fymaCopyShiftX, fymaCopyShiftY),
                          } as CSSProperties)
                        : undefined
                    }
                  >
                    <p className={styles.previewManifest}>{editorial.bodyRight}</p>
                    <p
                      className={[styles.previewSignOff, isFyma ? styles.previewSignOffFyma : ""]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {editorial.bodySignOff}
                    </p>
                  </div>
                  <div className={styles.ctaRow}>
                    <button
                      type="button"
                      className={EDITORIAL_DISCOVER_CTA_BTN_CLASS}
                      onClick={onCta}
                    >
                      <span className="gold-text">{t("editorialBanners.discoverCta")}</span>
                    </button>
                  </div>
                </div>
              ) : null}
              {!def.leadOnRightColumn && !isRightPane ? (
                <div className={styles.previewCol}>
                  <h2 id={`${def.id}-banner-title`} className={cn(styles.previewTitle, "dingry-gold-foil-text")}>
                    {titleLines[0]}
                    {titleLines.length > 1 ? (
                      <>
                        <br />
                        {titleLines.slice(1).join(" ")}
                      </>
                    ) : null}
                  </h2>
                  <p className={styles.previewLead}>{editorial.lead}</p>
                </div>
              ) : null}

              {isRightPane ? <div className={styles.previewColMediaPad} aria-hidden /> : null}

              {!isRightPane ? (
                <div
                  className={headPickSurface("previewCopy", styles.previewCol ?? "")}
                  style={
                    def.id === "dingry" && headTunePickMode
                      ? editorialHeadTuneShiftStyle(previewCopyShiftX, previewCopyShiftY)
                      : undefined
                  }
                  onClick={() => pickHeadModule("previewCopy")}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") pickHeadModule("previewCopy");
                  }}
                  role={headTunePickMode && def.id === "dingry" ? "button" : undefined}
                  tabIndex={headTunePickMode && def.id === "dingry" ? 0 : undefined}
                >
                  {def.leadOnRightColumn && def.titleOnRightColumn ? (
                    <h2 id={`${def.id}-banner-title`} className={cn(styles.previewTitle, "dingry-gold-foil-text")}>
                      {titleLines[0]}
                      {titleLines.length > 1 ? (
                        <>
                          <br />
                          {titleLines.slice(1).join(" ")}
                        </>
                      ) : null}
                    </h2>
                  ) : null}
                  {def.leadOnRightColumn ? <p className={styles.previewLead}>{editorial.lead}</p> : null}
                  <p className={`${styles.previewKicker} gold-text`}>{editorial.kickerRight}</p>
                  <p className={styles.previewHook}>{editorial.bodyRight}</p>
                  <div className={styles.ctaRow}>
                    <button
                      type="button"
                      className={EDITORIAL_DISCOVER_CTA_BTN_CLASS}
                      onClick={onCta}
                    >
                      <span className="gold-text">{t("editorialBanners.discoverCta")}</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </>
        )}
      </article>
      {adminAdjust && editorialSmartOpen ? (
        <BannerAdminTunePanelBridge dragKey={`editorial-smart-${def.id}`} placement="viewport">
          <BannerAdminSmartTunePanel
            hint={smartPanelHint}
            scopeTabs={smartScopeTabs}
            scopeId={smartScope}
            onScopeSelect={(id) => setSmartScope(id as EditorialBannerSmartScope)}
            scopeBody={
              smartScope === "textes" ? (
                <AdminStorefrontSectionTools className="mx-auto w-full justify-center">
                  <AdminStorefrontCopyTrigger
                    mode="editorial"
                    editorialBannerId={def.i18nKey}
                    className="!static"
                    ariaLabel={`Modifier les textes du bandeau ${headLogo.label}`}
                  />
                </AdminStorefrontSectionTools>
              ) : undefined
            }
            modules={smartPanelModules}
            activeId={smartPanelActiveId}
            onSelect={smartPanelOnSelect}
            onSave={smartPanelOnSave}
            onReset={smartScope === "textes" ? undefined : smartPanelOnReset}
            onClose={() => void smartPanelOnClose()}
            saveDisabled={smartPanelSaveDisabled}
            saving={smartPanelSaving}
            primaryNudgeMode={headTuneShiftPanelSliders.primaryNudgeMode}
            secondarySlider={headTuneShiftPanelSliders.secondarySlider}
            secondaryNudgeMode={headTuneShiftPanelSliders.secondaryNudgeMode}
            tertiarySlider={headTuneShiftPanelSliders.tertiarySlider}
            tertiaryNudgeMode={headTuneShiftPanelSliders.tertiaryNudgeMode}
          />
        </BannerAdminTunePanelBridge>
      ) : null}
      {def.id === "dingry" || def.id === "fyma" ? (
        <div
          className="dingry-gold-rule-top relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] mt-7 w-screen max-w-[100vw] md:mt-9"
          aria-hidden
        />
      ) : null}
    </div>
  );
}

/** Trois bandeaux éditoriaux marque (gabarit Origines) — vitrine uniquement. */
export function BrandHeritageBanners({ onDiscoverBrand, adminAdjust = false }: BrandHeritageBannersProps) {
  const { t } = useTranslation();
  const {
    headLogoScales,
    updateHeadLogoScale,
    saveScales,
    resetScales,
    saveStatus: headScaleSaveStatus,
    dirty: headScaleDirty,
  } = useEditorialHeadLogoScale(adminAdjust);
  const {
    headTuneShiftXMap,
    updateHeadTuneShiftX,
    updateHeadTuneShiftY,
    saveHeadTuneShiftX,
    resetHeadTuneShiftX,
    saveStatus: headTuneShiftXSaveStatus,
    dirty: headTuneShiftXDirty,
  } = useEditorialHeadTuneShiftX(adminAdjust);
  const {
    fymaCopyWidthPercent,
    updateFymaCopyWidth,
    saveWidth,
    resetWidth,
    saveStatus: fymaCopySaveStatus,
    dirty: fymaCopyDirty,
  } = useEditorialFymaCopyWidth(adminAdjust);
  const {
    fymaMediaScalePercent,
    updateFymaMediaScale,
    saveMediaScale,
    resetMediaScale,
    saveStatus: fymaMediaSaveStatus,
    dirty: fymaMediaDirty,
  } = useEditorialFymaMediaScale(adminAdjust);
  const {
    rtsTriptychBlockShifts,
    updateRtsTriptychBlockShift,
    saveShift,
    resetShift,
    saveStatus: rtsShiftSaveStatus,
    dirty: rtsShiftDirty,
  } = useEditorialRtsTriptychCenterShift(adminAdjust);
  const { focusMap, setFocusForBanner } = useEditorialBannerFocusMap();
  const [editorialSmartBannerId, setEditorialSmartBannerId] = useState<EditorialBannerId | null>(
    null,
  );

  const saveHeadLogoScales = useCallback(async (): Promise<boolean> => {
    if (
      !adminAdjust ||
      headScaleSaveStatus === "saving" ||
      headTuneShiftXSaveStatus === "saving" ||
      fymaCopySaveStatus === "saving" ||
      fymaMediaSaveStatus === "saving"
    ) {
      return false;
    }
    const jobs: Promise<boolean>[] = [];
    if (headScaleDirty) jobs.push(saveScales());
    if (headTuneShiftXDirty) jobs.push(saveHeadTuneShiftX());
    if (fymaCopyDirty) jobs.push(saveWidth());
    if (fymaMediaDirty) jobs.push(saveMediaScale());
    if (jobs.length === 0) return true;
    const results = await Promise.all(jobs);
    return results.every(Boolean);
  }, [
    adminAdjust,
    fymaCopyDirty,
    fymaCopySaveStatus,
    fymaMediaDirty,
    fymaMediaSaveStatus,
    headScaleDirty,
    headScaleSaveStatus,
    headTuneShiftXDirty,
    headTuneShiftXSaveStatus,
    saveHeadTuneShiftX,
    saveMediaScale,
    saveScales,
    saveWidth,
  ]);

  const resetHeadLogoScales = useCallback(() => {
    if (
      !adminAdjust ||
      headScaleSaveStatus === "saving" ||
      headTuneShiftXSaveStatus === "saving" ||
      fymaCopySaveStatus === "saving" ||
      fymaMediaSaveStatus === "saving"
    ) {
      return;
    }
    resetScales();
    resetHeadTuneShiftX();
    resetWidth();
    resetMediaScale();
  }, [
    adminAdjust,
    fymaCopySaveStatus,
    fymaMediaSaveStatus,
    headScaleSaveStatus,
    headTuneShiftXSaveStatus,
    resetHeadTuneShiftX,
    resetMediaScale,
    resetScales,
    resetWidth,
  ]);

  const toggleEditorialSmartForBanner = useCallback((id: EditorialBannerId) => {
    setEditorialSmartBannerId((current) => (current === id ? null : id));
  }, []);

  const saveTriptychShift = useCallback(() => {
    if (!adminAdjust || rtsShiftSaveStatus === "saving") return;
    if (rtsShiftDirty) saveShift();
  }, [adminAdjust, rtsShiftDirty, rtsShiftSaveStatus, saveShift]);

  const resetTriptychShift = useCallback(() => {
    if (!adminAdjust || rtsShiftSaveStatus === "saving") return;
    resetShift();
  }, [adminAdjust, rtsShiftSaveStatus, resetShift]);

  const tuningSaving =
    headScaleSaveStatus === "saving" ||
    headTuneShiftXSaveStatus === "saving" ||
    fymaCopySaveStatus === "saving" ||
    fymaMediaSaveStatus === "saving";
  const tuningSaveDisabled =
    !headScaleDirty && !headTuneShiftXDirty && !fymaCopyDirty && !fymaMediaDirty;

  const triptychShiftSaving = rtsShiftSaveStatus === "saving";
  const triptychShiftSaveDisabled = !rtsShiftDirty;

  return (
    <section
      id="editorial-banners"
      className="dingry-editorial-banners-band dingry-gold-rule-top relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] overflow-x-clip pt-10 pb-0 md:pt-14 md:pb-2"
      aria-label={t("editorialBanners.sectionAria")}
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
      <div className={styles.stack}>
        {EDITORIAL_HERITAGE_BANNERS.map((def) => (
          <HeritageBannerCard
            key={def.id}
            def={def}
            onDiscoverBrand={onDiscoverBrand}
            adminAdjust={adminAdjust}
            focus={focusMap[def.id]}
            onFocusChange={(next) => setFocusForBanner(def.id, next)}
            headLogoScale={headLogoScales[def.id]}
            fymaCopyWidthPercent={fymaCopyWidthPercent}
            fymaMediaScalePercent={fymaMediaScalePercent}
            editorialSmartOpen={editorialSmartBannerId === def.id}
            onToggleEditorialSmart={() => toggleEditorialSmartForBanner(def.id)}
            onHeadLogoScaleChange={(value) => updateHeadLogoScale(def.id, value)}
            onFymaCopyWidthChange={updateFymaCopyWidth}
            onFymaMediaScaleChange={updateFymaMediaScale}
            headTuneShiftXMap={headTuneShiftXMap}
            onHeadTuneShiftXChange={(target, value) => updateHeadTuneShiftX(def.id, target, value)}
            onHeadTuneShiftYChange={(target, value) => updateHeadTuneShiftY(def.id, target, value)}
            onSaveTuning={saveHeadLogoScales}
            onResetTuning={resetHeadLogoScales}
            tuningSaveDisabled={tuningSaveDisabled}
            tuningSaving={tuningSaving}
            rtsTriptychBlockShifts={rtsTriptychBlockShifts}
            onRtsTriptychBlockShiftChange={updateRtsTriptychBlockShift}
            onSaveTriptychShift={saveTriptychShift}
            onResetTriptychShift={resetTriptychShift}
            triptychShiftSaveDisabled={triptychShiftSaveDisabled}
            triptychShiftSaving={triptychShiftSaving}
          />
        ))}
      </div>
      </div>
    </section>
  );
}
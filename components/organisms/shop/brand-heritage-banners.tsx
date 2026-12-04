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
import { MoveVertical, Pencil, SlidersHorizontal } from "lucide-react";
import type { Brand } from "@/lib/admin/types";
import {
  ADMIN_STOREFRONT_PENCIL_BTN_CLASS,
  AdminStorefrontCopyTrigger,
} from "@/components/molecules/shop/admin-storefront-copy-panel";
import { editorialBannerCopyFor } from "@/lib/shop-storefront-copy";
import { useShopStorefrontCopy } from "@/hooks/shop-storefront-copy-context";
import { EDITORIAL_HERITAGE_BANNERS, type EditorialHeritageBannerDefinition } from "@/lib/editorial-sections";
import { cn } from "@/lib/utils";
import {
  clampEditorialBannerFocus,
  editorialBannerObjectPosition,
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
import { useEditorialRtsTriptychCenterShift } from "@/components/organisms/shop/hooks/use-editorial-rts-triptych-center-shift";
import {
  RTS_TRIPTYCH_BLOCK_IDS,
  RTS_TRIPTYCH_BLOCK_LABELS,
  RTS_TRIPTYCH_CENTER_SHIFT_MAX,
  RTS_TRIPTYCH_CENTER_SHIFT_MIN,
  rtsTriptychCenterShiftStyle,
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
import styles from "./brand-heritage-banners.module.css";

const FOCUS_DRAG_SENSITIVITY = 0.12;
const FOCUS_SAVE_DEBOUNCE_MS = 400;

type HeadTuneModuleId = "headLogo" | "fymaPhoto" | "fymaCopyWidth";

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
  headTuningOpen,
  onToggleHeadTuning,
  onHeadLogoScaleChange,
  onFymaCopyWidthChange,
  onFymaMediaScaleChange,
  onSaveTuning,
  onResetTuning,
  tuningSaveDisabled,
  tuningSaving,
  rtsTriptychBlockShifts,
  triptychShiftEditorOpen,
  onToggleTriptychShift,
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
  headTuningOpen: boolean;
  onToggleHeadTuning: () => void;
  onHeadLogoScaleChange: (value: number) => void;
  onFymaCopyWidthChange: (value: number) => void;
  onFymaMediaScaleChange: (value: number) => void;
  onSaveTuning: () => void;
  onResetTuning: () => void;
  tuningSaveDisabled: boolean;
  tuningSaving: boolean;
  rtsTriptychBlockShifts: RtsTriptychBlockShifts;
  triptychShiftEditorOpen: boolean;
  onToggleTriptychShift: () => void;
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
  const [focusEditorOpen, setFocusEditorOpen] = useState(false);
  const [rtsShiftTarget, setRtsShiftTarget] = useState<RtsTriptychBlockId>("title");
  const [headTuneTarget, setHeadTuneTarget] = useState<HeadTuneModuleId>("headLogo");
  const [dragging, setDragging] = useState(false);
  const [focusStatus, setFocusStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dragRef = useRef<{ x: number; y: number; focus: EditorialBannerFocus } | null>(null);
  const latestFocusRef = useRef(focus);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragTargetRef = useRef<HTMLDivElement>(null);
  const framingActive = adminAdjust && focusEditorOpen;
  const title = editorial.title;
  const titleLines = title.includes("\n") ? title.split("\n") : [title];
  const headLogo = EDITORIAL_HERITAGE_HEAD_LOGOS[def.i18nKey];
  const isLeftPane = def.mediaLayout === "leftPane";
  const isRightPane = def.mediaLayout === "rightPane";
  const isFyma = def.id === "fyma";
  const isRtsTriptych = def.id === "rockTheStreet" && isTriptych;
  const triptychShiftPickMode = adminAdjust && isRtsTriptych && triptychShiftEditorOpen;
  const [triptychCopyExpanded, setTriptychCopyExpanded] = useState(false);
  const pickTriptychBlock = useCallback(
    (blockId: RtsTriptychBlockId) => {
      if (!triptychShiftPickMode) return;
      setRtsShiftTarget(blockId);
    },
    [triptychShiftPickMode],
  );
  const headTunePickMode = adminAdjust && headTuningOpen;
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
  ]);

  const triptychShiftModules = useMemo((): BannerAdminTuneModule[] => {
    if (!isRtsTriptych) return [];
    return RTS_TRIPTYCH_BLOCK_IDS.map((blockId) => {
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
    if (headTuningOpen) setHeadTuneTarget("headLogo");
  }, [def.id, headTuningOpen]);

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

  const headAdminActions = adminAdjust ? (
    <div className="flex shrink-0 items-center gap-1.5">
      <button
        type="button"
        className={ADMIN_STOREFRONT_PENCIL_BTN_CLASS}
        aria-label={`Régler la taille du logo ${headLogo.label}`}
        aria-pressed={headTuningOpen}
        onClick={onToggleHeadTuning}
      >
        <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
      <button
        type="button"
        className={ADMIN_STOREFRONT_PENCIL_BTN_CLASS}
        aria-label={t("editorialBanners.adminFrameAria", {
          brand: headLogo.label,
        })}
        aria-pressed={focusEditorOpen}
        onClick={() => setFocusEditorOpen((open) => !open)}
      >
        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      </button>
      {isRtsTriptych ? (
        <button
          type="button"
          className={ADMIN_STOREFRONT_PENCIL_BTN_CLASS}
          aria-label="Déplacer titre, texte et bouton du triptych Rock The Street"
          aria-pressed={triptychShiftEditorOpen}
          onClick={onToggleTriptychShift}
        >
          <MoveVertical className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        </button>
      ) : null}
    </div>
  ) : null;

  const tuneBridgeOpen =
    adminAdjust && (headTuningOpen || (isRtsTriptych && triptychShiftEditorOpen));

  const editorialTuneGuides = useMemo(() => {
    if (adminAdjust && headTuningOpen) {
      if (headTuneTarget === "headLogo") {
        return {
          horizontal: {
            value: headLogoScale,
            snapTo: 100,
            label: "logo · 100 %",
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
        };
      }
      if (headTuneTarget === "fymaCopyWidth") {
        return {
          horizontal: {
            value: fymaCopyWidthPercent,
            snapTo: 100,
            label: "texte · 100 %",
          },
        };
      }
    }
    if (adminAdjust && isRtsTriptych && triptychShiftEditorOpen) {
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
    fymaCopyWidthPercent,
    fymaMediaScalePercent,
    headLogoScale,
    headTuneTarget,
    headTuningOpen,
    isRtsTriptych,
    rtsShiftTarget,
    rtsTriptychBlockShifts,
    triptychShiftEditorOpen,
  ]);

  return (
    <div className={adminTuneHostClass(Boolean(tuneBridgeOpen), "relative")}>
      {editorialTuneGuides ? (
        <AdminTuneAlignmentGuides
          className="dingry-editorial-tune-guides"
          {...editorialTuneGuides}
        />
      ) : null}
      {isPhotoFullBleed ? null : (
      <div
        className={cn(
          styles.bannerHead,
          def.headerLeadRail ? styles.bannerHeadWithRail : undefined,
        )}
      >
        {adminAdjust ? (
          <AdminStorefrontCopyTrigger
            mode="editorial"
            editorialBannerId={def.i18nKey}
            className="absolute right-0 top-0 z-[5]"
            ariaLabel={`Modifier les textes du bandeau ${headLogo.label}`}
          />
        ) : null}
        {/* eslint-disable-next-line @next/next/no-img-element -- wordmarks marque validés */}
        <img
          src={headLogo.src}
          alt={headLogo.label}
          className={headPickSurface(
            "headLogo",
            cn(styles.bannerBrandLogo, styles.bannerBrandLogoScaled) ?? "",
          )}
          style={editorialHeadLogoCssVars(def.id, headLogoScale) as CSSProperties}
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
          <div className={styles.triptychGrid}>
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
              className={styles.triptychCenter}
              style={
                isRtsTriptych
                  ? (rtsTriptychCenterShiftStyle(rtsTriptychBlockShifts) as CSSProperties)
                  : undefined
              }
            >
              {def.centerSymbolSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={def.centerSymbolSrc}
                  alt=""
                  className={triptychPickSurface("symbol", styles.triptychSymbol ?? "")}
                  decoding="async"
                  aria-hidden={!triptychShiftPickMode}
                  onClick={() => pickTriptychBlock("symbol")}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") pickTriptychBlock("symbol");
                  }}
                  role={triptychShiftPickMode ? "button" : undefined}
                  tabIndex={triptychShiftPickMode ? 0 : undefined}
                />
              ) : null}
              <h2
                id={`${def.id}-banner-title`}
                className={triptychPickSurface("title", `${styles.triptychTitle} gold-text`)}
                onClick={() => pickTriptychBlock("title")}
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
                className={triptychPickSurface("copy", styles.triptychCopy ?? "")}
                onClick={() => pickTriptychBlock("copy")}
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
                style={{ objectPosition }}
                loading="lazy"
                decoding="async"
                onError={onSideRightError}
              />
            </div>
          </div>
        ) : isPhotoFullBleed ? (
          <div className={styles.fymaStage}>
            {adminAdjust ? (
              <AdminStorefrontCopyTrigger
                mode="editorial"
                editorialBannerId={def.i18nKey}
                className="absolute right-3 top-3 z-[5] md:right-4 md:top-4"
                ariaLabel={`Modifier les textes du bandeau ${headLogo.label}`}
              />
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element -- wordmark marque validé */}
            <img
              src={headLogo.src}
              alt={headLogo.label}
              className={headPickSurface(
                "headLogo",
                cn(styles.bannerBrandLogo, styles.fymaStageLogo) ?? "",
              )}
              style={editorialHeadLogoCssVars(def.id, headLogoScale) as CSSProperties}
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
                style={isFyma ? fymaCopyBlockStyle(fymaCopyWidthPercent) : undefined}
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
              style={isFyma ? (fymaStageMediaStyle(fymaMediaScalePercent) as CSSProperties) : undefined}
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
                className={cn(
                  styles.fymaStageMediaImg,
                  framingActive ? styles.fymaStageMediaImgFraming : undefined,
                )}
                style={framingActive ? { objectPosition } : undefined}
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
            {/* eslint-disable-next-line @next/next/no-img-element -- URLs locales / R2 */}
            <img
              src={src}
              alt=""
              aria-hidden
              className={mediaClass}
              style={{ objectPosition }}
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
                    style={isFyma ? fymaCopyBlockStyle(fymaCopyWidthPercent) : undefined}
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
                  <h2 id={`${def.id}-banner-title`} className={styles.previewTitle}>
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
                <div className={styles.previewCol}>
                  {def.leadOnRightColumn && def.titleOnRightColumn ? (
                    <h2 id={`${def.id}-banner-title`} className={styles.previewTitle}>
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
      {adminAdjust && headTuningOpen ? (
        <BannerAdminTunePanelBridge dragKey={`editorial-head-${def.id}`}>
          <BannerAdminSmartTunePanel
            hint="Bandeau · repères or · aimant 100 % · contour or = module actif"
            modules={headTuneModules}
            activeId={headTuneTarget}
            onSelect={(id) => setHeadTuneTarget(id as HeadTuneModuleId)}
            onSave={onSaveTuning}
            onReset={onResetTuning}
            onClose={onToggleHeadTuning}
            saveDisabled={tuningSaveDisabled}
            saving={tuningSaving}
          />
        </BannerAdminTunePanelBridge>
      ) : null}
      {adminAdjust && isRtsTriptych && triptychShiftEditorOpen ? (
        <BannerAdminTunePanelBridge dragKey={`editorial-rts-shift-${def.id}`}>
          <BannerAdminSmartTunePanel
            hint="Triptych · repères or · centre 0 % · + = descend"
            modules={triptychShiftModules}
            activeId={rtsShiftTarget}
            onSelect={(id) => setRtsShiftTarget(id as RtsTriptychBlockId)}
            onSave={onSaveTriptychShift}
            onReset={onResetTriptychShift}
            onClose={onToggleTriptychShift}
            saveDisabled={triptychShiftSaveDisabled}
            saving={triptychShiftSaving}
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
  const [headScaleEditorBannerId, setHeadScaleEditorBannerId] = useState<EditorialBannerId | null>(
    null,
  );
  const [triptychShiftEditorBannerId, setTriptychShiftEditorBannerId] =
    useState<EditorialBannerId | null>(null);

  const saveHeadLogoScales = useCallback(() => {
    if (
      !adminAdjust ||
      headScaleSaveStatus === "saving" ||
      fymaCopySaveStatus === "saving" ||
      fymaMediaSaveStatus === "saving"
    ) {
      return;
    }
    if (headScaleDirty) saveScales();
    if (fymaCopyDirty) saveWidth();
    if (fymaMediaDirty) saveMediaScale();
  }, [
    adminAdjust,
    fymaCopyDirty,
    fymaCopySaveStatus,
    fymaMediaDirty,
    fymaMediaSaveStatus,
    headScaleDirty,
    headScaleSaveStatus,
    saveMediaScale,
    saveScales,
    saveWidth,
  ]);

  const resetHeadLogoScales = useCallback(() => {
    if (
      !adminAdjust ||
      headScaleSaveStatus === "saving" ||
      fymaCopySaveStatus === "saving" ||
      fymaMediaSaveStatus === "saving"
    ) {
      return;
    }
    resetScales();
    resetWidth();
    resetMediaScale();
  }, [
    adminAdjust,
    fymaCopySaveStatus,
    fymaMediaSaveStatus,
    headScaleSaveStatus,
    resetMediaScale,
    resetScales,
    resetWidth,
  ]);

  const toggleHeadTuningForBanner = useCallback((id: EditorialBannerId) => {
    setHeadScaleEditorBannerId((current) => (current === id ? null : id));
  }, []);

  const toggleTriptychShiftForBanner = useCallback((id: EditorialBannerId) => {
    setTriptychShiftEditorBannerId((current) => (current === id ? null : id));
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
    fymaCopySaveStatus === "saving" ||
    fymaMediaSaveStatus === "saving";
  const tuningSaveDisabled = !headScaleDirty && !fymaCopyDirty && !fymaMediaDirty;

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
            headTuningOpen={headScaleEditorBannerId === def.id}
            onToggleHeadTuning={() => toggleHeadTuningForBanner(def.id)}
            onHeadLogoScaleChange={(value) => updateHeadLogoScale(def.id, value)}
            onFymaCopyWidthChange={updateFymaCopyWidth}
            onFymaMediaScaleChange={updateFymaMediaScale}
            onSaveTuning={saveHeadLogoScales}
            onResetTuning={resetHeadLogoScales}
            tuningSaveDisabled={tuningSaveDisabled}
            tuningSaving={tuningSaving}
            rtsTriptychBlockShifts={rtsTriptychBlockShifts}
            triptychShiftEditorOpen={triptychShiftEditorBannerId === def.id}
            onToggleTriptychShift={() => toggleTriptychShiftForBanner(def.id)}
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
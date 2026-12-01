"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Pencil, SlidersHorizontal } from "lucide-react";
import type { Brand } from "@/lib/admin/types";
import { ADMIN_STOREFRONT_PENCIL_BTN_CLASS } from "@/components/molecules/shop/admin-storefront-copy-panel";
import { EDITORIAL_HERITAGE_BANNERS, type EditorialHeritageBannerDefinition } from "@/lib/editorial-sections";
import { cn } from "@/lib/utils";
import {
  DEFAULT_EDITORIAL_BANNER_FOCUS,
  clampEditorialBannerFocus,
  editorialBannerObjectPosition,
  type EditorialBannerFocus,
} from "@/lib/editorial-banner-focus";
import {
  clampFymaCopyWidthPercent,
  DEFAULT_FYMA_COPY_WIDTH_PERCENT,
  FYMA_COPY_WIDTH_MAX,
  FYMA_COPY_WIDTH_MIN,
  fymaCopyBlockStyle,
  normalizeFymaCopyWidthPercent,
} from "@/lib/editorial-fyma-copy-width";
import {
  clampEditorialHeadLogoScale,
  DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP,
  EDITORIAL_HEAD_LOGO_SCALE_MAX,
  EDITORIAL_HEAD_LOGO_SCALE_MIN,
  editorialHeadLogoCssVars,
  normalizeEditorialHeadLogoScaleMap,
  type EditorialHeadLogoScaleMap,
} from "@/lib/editorial-heritage-head-logo-scale";
import { EDITORIAL_HERITAGE_HEAD_LOGOS } from "@/lib/catalog-brand-logos";
import type { EditorialBannerId } from "@/lib/editorial-sections";
import { useTranslation } from "@/hooks/use-translation";
import styles from "./brand-heritage-banners.module.css";

const FOCUS_DRAG_SENSITIVITY = 0.12;
const FOCUS_SAVE_DEBOUNCE_MS = 400;

type BrandHeritageBannersProps = {
  onDiscoverBrand: (brand: Brand) => void;
  /** Glisser le visuel pour cadrer (session admin uniquement). */
  adminAdjust?: boolean;
};

function headLogoScaleLabel(id: EditorialBannerId): string {
  if (id === "rockTheStreet") return "Rock The Street";
  if (id === "fyma") return "FYMA";
  return "DINGRY";
}

function HeritageBannerCard({
  def,
  onDiscoverBrand,
  adminAdjust,
  headLogoScale,
  fymaCopyWidthPercent,
  headTuningOpen,
  onToggleHeadTuning,
  onHeadLogoScaleChange,
  onFymaCopyWidthChange,
  onSaveTuning,
  onResetTuning,
  tuningSaveDisabled,
  tuningSaving,
}: {
  def: EditorialHeritageBannerDefinition;
  onDiscoverBrand: (brand: Brand) => void;
  adminAdjust: boolean;
  headLogoScale: number;
  fymaCopyWidthPercent: number;
  headTuningOpen: boolean;
  onToggleHeadTuning: () => void;
  onHeadLogoScaleChange: (value: number) => void;
  onFymaCopyWidthChange: (value: number) => void;
  onSaveTuning: () => void;
  onResetTuning: () => void;
  tuningSaveDisabled: boolean;
  tuningSaving: boolean;
}) {
  const { t } = useTranslation();
  const prefix = `editorialBanners.${def.i18nKey}`;
  const isTriptych = def.mediaLayout === "triptych";
  const [src, setSrc] = useState(def.backgroundSrc);
  const [sideLeftSrc, setSideLeftSrc] = useState(def.sideSrcLeft ?? def.backgroundSrc);
  const [sideRightSrc, setSideRightSrc] = useState(def.sideSrcRight ?? def.backgroundSrc);
  const [focus, setFocus] = useState<EditorialBannerFocus>(() => ({
    ...DEFAULT_EDITORIAL_BANNER_FOCUS[def.id],
  }));
  const [focusEditorOpen, setFocusEditorOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [focusStatus, setFocusStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dragRef = useRef<{ x: number; y: number; focus: EditorialBannerFocus } | null>(null);
  const focusTouchedRef = useRef(false);
  const latestFocusRef = useRef(focus);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragTargetRef = useRef<HTMLDivElement>(null);
  const framingActive = adminAdjust && focusEditorOpen;
  const title = t(`${prefix}.title`);
  const titleLines = title.includes("\n") ? title.split("\n") : [title];
  const headLogo = EDITORIAL_HERITAGE_HEAD_LOGOS[def.i18nKey];
  const isLeftPane = def.mediaLayout === "leftPane";
  const isRightPane = def.mediaLayout === "rightPane";
  const isFyma = def.id === "fyma";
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

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/editorial-banner-focus")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Partial<Record<string, EditorialBannerFocus>> | null) => {
        if (cancelled || !data || focusTouchedRef.current) return;
        const saved = data[def.id];
        if (saved && typeof saved.x === "number" && typeof saved.y === "number") {
          setFocus({
            x: clampEditorialBannerFocus(saved.x),
            y: clampEditorialBannerFocus(saved.y),
          });
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [def.id]);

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
      focusTouchedRef.current = true;
      const next = {
        x: clampEditorialBannerFocus(drag.focus.x - deltaX * FOCUS_DRAG_SENSITIVITY),
        y: clampEditorialBannerFocus(drag.focus.y - deltaY * FOCUS_DRAG_SENSITIVITY),
      };
      latestFocusRef.current = next;
      setFocus(next);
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
  }, [adminAdjust, dragging, saveFocus, scheduleSaveFocus]);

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
    </div>
  ) : null;

  return (
    <div>
      {isPhotoFullBleed ? null : (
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
          className={cn(styles.bannerBrandLogo, styles.bannerBrandLogoScaled)}
          style={editorialHeadLogoCssVars(def.id, headLogoScale) as CSSProperties}
          decoding="async"
        />
        {def.headerLeadRail ? (
          <div className={styles.bannerHeadRail}>
            <span className={styles.bannerHeadRule} aria-hidden />
            <p className={`${styles.bannerHeadLead} gold-text`}>{t(`${prefix}.lead`)}</p>
            <span className={styles.bannerHeadRule} aria-hidden />
          </div>
        ) : null}
        {headAdminActions}
      </div>
      )}

      {adminAdjust && headTuningOpen ? (
        <div className={styles.bannerAdminTune}>
          <label className={styles.bannerAdminTuneLabel}>
            <span>
              {headLogoScaleLabel(def.id)} · logo · {headLogoScale}%
            </span>
            <input
              type="range"
              min={EDITORIAL_HEAD_LOGO_SCALE_MIN}
              max={EDITORIAL_HEAD_LOGO_SCALE_MAX}
              step={1}
              value={headLogoScale}
              aria-label={`Taille logo ${headLogo.label}`}
              className="dingry-footer-shift-range"
              onChange={(event) => onHeadLogoScaleChange(Number(event.target.value))}
            />
          </label>
          {isFyma ? (
            <label className={styles.bannerAdminTuneLabel}>
              <span>FYMA · largeur bloc texte · {fymaCopyWidthPercent}%</span>
              <input
                type="range"
                min={FYMA_COPY_WIDTH_MIN}
                max={FYMA_COPY_WIDTH_MAX}
                step={1}
                value={fymaCopyWidthPercent}
                aria-label="Largeur bloc texte FYMA"
                className="dingry-footer-shift-range"
                onChange={(event) => onFymaCopyWidthChange(Number(event.target.value))}
              />
            </label>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="h-9 border border-[#c9a227]/70 px-3 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#c9a227] disabled:opacity-40"
              disabled={tuningSaveDisabled || tuningSaving}
              onClick={onSaveTuning}
            >
              {tuningSaving ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button
              type="button"
              className="h-9 border border-white/25 px-3 text-[9px] uppercase tracking-[0.12em] text-white/75 disabled:opacity-40"
              disabled={tuningSaving}
              onClick={onResetTuning}
            >
              Réinitialiser
            </button>
          </div>
        </div>
      ) : null}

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
            <div className={styles.triptychCenter}>
              {def.centerSymbolSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={def.centerSymbolSrc}
                  alt=""
                  className={styles.triptychSymbol}
                  decoding="async"
                  aria-hidden
                />
              ) : null}
              <h2 id={`${def.id}-banner-title`} className={`${styles.triptychTitle} gold-text`}>
                {titleLines[0]}
                {titleLines.length > 1 ? (
                  <>
                    <br />
                    <span className={styles.triptychTitleLine}>{titleLines.slice(1).join(" ")}</span>
                  </>
                ) : null}
              </h2>
              <div className={styles.triptychCopy}>
                {t(`${prefix}.hookLeft`) ? (
                  <p className={styles.triptychBody}>{t(`${prefix}.hookLeft`)}</p>
                ) : null}
                <p className={styles.triptychBody}>{t(`${prefix}.bodyRight`)}</p>
              </div>
              <div className={styles.triptychCtaRow}>
                <button
                  type="button"
                  className="dingry-catalog-custom-tab dingry-nav-custom-tab dingry-interactive-luxe inline-flex min-h-11 shrink-0 items-center px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] lg:px-4 lg:text-[10px] lg:tracking-[0.18em]"
                  onClick={onCta}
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
            {/* eslint-disable-next-line @next/next/no-img-element -- wordmark marque validé */}
            <img
              src={headLogo.src}
              alt={headLogo.label}
              className={cn(styles.bannerBrandLogo, styles.fymaStageLogo)}
              style={editorialHeadLogoCssVars(def.id, headLogoScale) as CSSProperties}
              decoding="async"
            />
            <div className={styles.fymaStageRail}>
              {def.headerLeadRail ? (
                <div className={styles.bannerHeadRail}>
                  <span className={styles.bannerHeadRule} aria-hidden />
                  <p className={`${styles.bannerHeadLead} gold-text`}>{t(`${prefix}.lead`)}</p>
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
                className={styles.fymaCopyBlock}
                style={isFyma ? fymaCopyBlockStyle(fymaCopyWidthPercent) : undefined}
              >
                <p className={styles.previewManifest}>{t(`${prefix}.bodyRight`)}</p>
                <p className={`${styles.previewSignOff} ${styles.previewSignOffFyma}`}>
                  {t(`${prefix}.bodySignOff`)}
                </p>
              </div>
              <div className={styles.ctaRow}>
                <button
                  type="button"
                  className="dingry-catalog-custom-tab dingry-nav-custom-tab dingry-interactive-luxe inline-flex min-h-11 shrink-0 items-center px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] lg:px-4 lg:text-[10px] lg:tracking-[0.18em]"
                  onClick={onCta}
                >
                  <span className="gold-text">{t("editorialBanners.discoverCta")}</span>
                </button>
              </div>
            </div>
            <div className={styles.fymaStageMedia}>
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
                    <p className={styles.previewManifest}>{t(`${prefix}.bodyRight`)}</p>
                    <p
                      className={[styles.previewSignOff, isFyma ? styles.previewSignOffFyma : ""]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {t(`${prefix}.bodySignOff`)}
                    </p>
                  </div>
                  <div className={styles.ctaRow}>
                    <button
                      type="button"
                      className="dingry-catalog-custom-tab dingry-nav-custom-tab dingry-interactive-luxe inline-flex min-h-11 shrink-0 items-center px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] lg:px-4 lg:text-[10px] lg:tracking-[0.18em]"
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
                  <p className={styles.previewLead}>{t(`${prefix}.lead`)}</p>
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
                  {def.leadOnRightColumn ? <p className={styles.previewLead}>{t(`${prefix}.lead`)}</p> : null}
                  <p className={`${styles.previewKicker} gold-text`}>{t(`${prefix}.kickerRight`)}</p>
                  <p className={styles.previewHook}>{t(`${prefix}.bodyRight`)}</p>
                  <div className={styles.ctaRow}>
                    <button
                      type="button"
                      className="dingry-catalog-custom-tab dingry-nav-custom-tab dingry-interactive-luxe inline-flex min-h-11 shrink-0 items-center px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] lg:px-4 lg:text-[10px] lg:tracking-[0.18em]"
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
    </div>
  );
}

/** Trois bandeaux éditoriaux marque (gabarit Origines) — vitrine uniquement. */
export function BrandHeritageBanners({ onDiscoverBrand, adminAdjust = false }: BrandHeritageBannersProps) {
  const { t } = useTranslation();
  const [headLogoScales, setHeadLogoScales] = useState<EditorialHeadLogoScaleMap>(
    DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP,
  );
  const [headScaleSaveStatus, setHeadScaleSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [headScaleDirty, setHeadScaleDirty] = useState(false);
  const [headScaleEditorBannerId, setHeadScaleEditorBannerId] = useState<EditorialBannerId | null>(
    null,
  );
  const [fymaCopyWidthPercent, setFymaCopyWidthPercent] = useState(DEFAULT_FYMA_COPY_WIDTH_PERCENT);
  const [fymaCopyDirty, setFymaCopyDirty] = useState(false);
  const [fymaCopySaveStatus, setFymaCopySaveStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const headScaleTouchedRef = useRef(false);
  const fymaCopyTouchedRef = useRef(false);
  const headScaleRef = useRef<EditorialHeadLogoScaleMap>(DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP);
  const fymaCopyRef = useRef(DEFAULT_FYMA_COPY_WIDTH_PERCENT);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/editorial-heritage-head-logo-scale")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (cancelled || headScaleTouchedRef.current) return;
        const next = normalizeEditorialHeadLogoScaleMap(data);
        headScaleRef.current = next;
        setHeadLogoScales(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/editorial-fyma-copy-width")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { fymaCopyWidthPercent?: number } | null) => {
        if (cancelled || fymaCopyTouchedRef.current) return;
        const next = normalizeFymaCopyWidthPercent(data);
        fymaCopyRef.current = next;
        setFymaCopyWidthPercent(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const persistFymaCopyWidth = useCallback(
    (widthPercent: number) => {
      if (!adminAdjust) return;
      setFymaCopySaveStatus("saving");
      void fetch("/api/admin/shop/editorial-fyma-copy-width", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ fymaCopyWidthPercent: widthPercent }),
      })
        .then((response) => {
          if (!response.ok) {
            setFymaCopySaveStatus("error");
            return;
          }
          return response.json() as Promise<{ fymaCopyWidthPercent: number }>;
        })
        .then((saved) => {
          if (!saved) return;
          fymaCopyRef.current = saved.fymaCopyWidthPercent;
          setFymaCopyWidthPercent(saved.fymaCopyWidthPercent);
          setFymaCopyDirty(false);
          setFymaCopySaveStatus("saved");
        })
        .catch(() => setFymaCopySaveStatus("error"));
    },
    [adminAdjust],
  );

  const persistHeadLogoScales = useCallback(
    (payload: EditorialHeadLogoScaleMap) => {
      if (!adminAdjust) return;
      setHeadScaleSaveStatus("saving");
      void fetch("/api/admin/shop/editorial-heritage-head-logo-scale", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((response) => {
          if (!response.ok) {
            setHeadScaleSaveStatus("error");
            return;
          }
          return response.json() as Promise<EditorialHeadLogoScaleMap>;
        })
        .then((saved) => {
          if (!saved) return;
          headScaleRef.current = saved;
          setHeadLogoScales(saved);
          setHeadScaleDirty(false);
          setHeadScaleSaveStatus("saved");
        })
        .catch(() => setHeadScaleSaveStatus("error"));
    },
    [adminAdjust],
  );

  const updateHeadLogoScale = useCallback((id: EditorialBannerId, value: number) => {
    const nextPercent = clampEditorialHeadLogoScale(value);
    headScaleTouchedRef.current = true;
    const next = { ...headScaleRef.current, [id]: nextPercent };
    headScaleRef.current = next;
    setHeadLogoScales(next);
    setHeadScaleDirty(true);
    setHeadScaleSaveStatus("idle");
  }, []);

  const updateFymaCopyWidth = useCallback((value: number) => {
    const nextPercent = clampFymaCopyWidthPercent(value);
    fymaCopyTouchedRef.current = true;
    fymaCopyRef.current = nextPercent;
    setFymaCopyWidthPercent(nextPercent);
    setFymaCopyDirty(true);
    setFymaCopySaveStatus("idle");
  }, []);

  const saveHeadLogoScales = useCallback(() => {
    if (!adminAdjust || headScaleSaveStatus === "saving" || fymaCopySaveStatus === "saving") return;
    if (headScaleDirty) persistHeadLogoScales(headScaleRef.current);
    if (fymaCopyDirty) persistFymaCopyWidth(fymaCopyRef.current);
  }, [
    adminAdjust,
    fymaCopyDirty,
    fymaCopySaveStatus,
    headScaleDirty,
    headScaleSaveStatus,
    persistFymaCopyWidth,
    persistHeadLogoScales,
  ]);

  const resetHeadLogoScales = useCallback(() => {
    if (!adminAdjust || headScaleSaveStatus === "saving" || fymaCopySaveStatus === "saving") return;
    const next = { ...DEFAULT_EDITORIAL_HEAD_LOGO_SCALE_MAP };
    headScaleTouchedRef.current = true;
    headScaleRef.current = next;
    setHeadLogoScales(next);
    setHeadScaleDirty(false);
    persistHeadLogoScales(next);
    fymaCopyTouchedRef.current = true;
    fymaCopyRef.current = DEFAULT_FYMA_COPY_WIDTH_PERCENT;
    setFymaCopyWidthPercent(DEFAULT_FYMA_COPY_WIDTH_PERCENT);
    setFymaCopyDirty(false);
    persistFymaCopyWidth(DEFAULT_FYMA_COPY_WIDTH_PERCENT);
  }, [adminAdjust, fymaCopySaveStatus, headScaleSaveStatus, persistFymaCopyWidth, persistHeadLogoScales]);

  const toggleHeadTuningForBanner = useCallback((id: EditorialBannerId) => {
    setHeadScaleEditorBannerId((current) => (current === id ? null : id));
  }, []);

  const tuningSaving = headScaleSaveStatus === "saving" || fymaCopySaveStatus === "saving";
  const tuningSaveDisabled = !headScaleDirty && !fymaCopyDirty;

  return (
    <section
      id="editorial-banners"
      className="dingry-editorial-banners-band dingry-gold-rule-top relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] overflow-x-clip py-10 md:py-14"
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
            headLogoScale={headLogoScales[def.id]}
            fymaCopyWidthPercent={fymaCopyWidthPercent}
            headTuningOpen={headScaleEditorBannerId === def.id}
            onToggleHeadTuning={() => toggleHeadTuningForBanner(def.id)}
            onHeadLogoScaleChange={(value) => updateHeadLogoScale(def.id, value)}
            onFymaCopyWidthChange={updateFymaCopyWidth}
            onSaveTuning={saveHeadLogoScales}
            onResetTuning={resetHeadLogoScales}
            tuningSaveDisabled={tuningSaveDisabled}
            tuningSaving={tuningSaving}
          />
        ))}
      </div>
      </div>
    </section>
  );
}
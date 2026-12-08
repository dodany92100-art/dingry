"use client";

import Image from "next/image";
import { Pencil } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import {
  clampShopHeroFocalAxis,
  clampShopHeroScale,
  resolveShopHeroFramingForViewport,
  shopHeroFocalFromPointerPosition,
  shopHeroFramingStyle,
  shopHeroSymbolFramingStyle,
  snapShopHeroFramingAxis,
  snapShopHeroFramingScale,
  SHOP_HERO_FRAMING_CENTER,
  SHOP_HERO_FRAMING_SNAP_TOLERANCE,
  SHOP_HERO_FOCAL_AXIS_MAX,
  SHOP_HERO_FOCAL_AXIS_MIN,
  SHOP_HERO_FOCAL_AXIS_STEP,
  SHOP_HERO_SCALE_SLIDER_STEP,
  type ShopHeroFramingMap,
  type ShopHeroFramingViewport,
} from "@/lib/shop-hero-framing";
import { cn } from "@/lib/utils";
import { resolveShopHeroSlideImageUrl, type ShopHeroMediaMap } from "@/lib/shop-hero-media";
import type { Brand } from "@/lib/admin/types";
import { shopHeroSlideIndexForBrand } from "@/lib/shop-hero-brand";
import {
  DEFAULT_SHOP_HERO_FRAMING_DEFAULTS,
  SHOP_HERO_SLIDES,
  isShopHeroSymbolAssetSrc,
  type ShopHeroSlide,
} from "@/lib/shop-hero-slides";
import { useTranslation } from "@/hooks/use-translation";
import { AdminTuneAlignmentGuides } from "@/components/molecules/shop/admin-tune-alignment-guides";
import { useAdminPanelDrag } from "@/hooks/use-admin-panel-drag";
import styles from "./shop-hero.module.css";

const AUTO_ADVANCE_MS = 7000;
const HERO_COMPACT_MEDIA = "(max-width: 767px)";

function subscribeHeroCompactViewport(onStoreChange: () => void) {
  const mq = window.matchMedia(HERO_COMPACT_MEDIA);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getHeroCompactViewport() {
  return window.matchMedia(HERO_COMPACT_MEDIA).matches;
}

function useHeroCompactViewport() {
  return useSyncExternalStore(subscribeHeroCompactViewport, getHeroCompactViewport, () => true);
}

type ShopHeroProps = {
  onDiscoverCollection?: () => void;
  /** Session admin : curseur de cadrage par slide. */
  adminAdjust?: boolean;
  /** Onglet marque nav → slide hero correspondant. */
  brandFocus?: Brand | null;
};

function slideIndexDelta(delta: number, length: number, current: number): number {
  return (current + delta + length) % length;
}

export function ShopHero({ onDiscoverCollection, adminAdjust = false, brandFocus = null }: ShopHeroProps) {
  const { t } = useTranslation();
  const [heroSlides, setHeroSlides] = useState<readonly ShopHeroSlide[]>(SHOP_HERO_SLIDES);
  const slideCount = heroSlides.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [framingMap, setFramingMap] = useState<ShopHeroFramingMap>(DEFAULT_SHOP_HERO_FRAMING_DEFAULTS);
  const [framingEditorOpen, setFramingEditorOpen] = useState(false);
  const [draftFraming, setDraftFraming] = useState<ShopHeroFramingViewport | null>(null);
  const heroCompact = useHeroCompactViewport();
  const [framingDirty, setFramingDirty] = useState(false);
  const [framingStatus, setFramingStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dragRef = useRef(false);
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeSlide = heroSlides[activeIndex];

  const applyHeroMedia = useCallback((media: ShopHeroMediaMap) => {
    setHeroSlides(
      SHOP_HERO_SLIDES.map((base) => {
        const src = resolveShopHeroSlideImageUrl(base.id, base.src, media);
        return { ...base, src };
      }),
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/hero-framing")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { framing?: ShopHeroFramingMap } | null) => {
        if (cancelled || !data?.framing) return;
        setFramingMap((current) => ({ ...current, ...data.framing }));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/hero-media")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { media?: ShopHeroMediaMap } | null) => {
        if (cancelled || !data?.media) return;
        applyHeroMedia(data.media);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [applyHeroMedia]);

  useEffect(() => {
    if (!brandFocus) return;
    const nextIndex = shopHeroSlideIndexForBrand(slideCount, brandFocus);
    setFramingEditorOpen(false);
    setDraftFraming(null);
    setAutoPlay(false);
    setActiveIndex(nextIndex);
  }, [brandFocus, slideCount]);

  const resolveSlideFraming = useCallback(
    (slide: ShopHeroSlide) =>
      resolveShopHeroFramingForViewport(slide.id, slide.defaultFraming, framingMap, heroCompact),
    [framingMap, heroCompact],
  );

  const effectiveFraming = useCallback(
    (slide: ShopHeroSlide): ShopHeroFramingViewport => {
      if (framingEditorOpen && slide.id === activeSlide?.id) {
        return draftFraming ?? resolveSlideFraming(slide);
      }
      return resolveSlideFraming(slide);
    },
    [activeSlide?.id, draftFraming, framingEditorOpen, resolveSlideFraming],
  );

  const activeResolvedFraming = useMemo(
    () => (activeSlide ? effectiveFraming(activeSlide) : null),
    [activeSlide, effectiveFraming],
  );

  const { panelStyle: heroFramingPanelStyle, pointerProps: heroFramingDragHandleProps } =
    useAdminPanelDrag(
      `hero-framing-${activeSlide?.id ?? "slide"}-${heroCompact ? "mobile" : "desktop"}`,
    );

  function openFramingEditor() {
    if (!activeSlide) return;
    setDraftFraming(resolveSlideFraming(activeSlide));
    setFramingEditorOpen(true);
    setFramingDirty(false);
    setFramingStatus("idle");
    setAutoPlay(false);
  }

  const patchDraftFraming = useCallback(
    (patch: Partial<ShopHeroFramingViewport>) => {
      setDraftFraming((prev) => {
        const base =
          prev ??
          (activeSlide ? resolveSlideFraming(activeSlide) : { focalX: 50, focalY: 40, scale: 1 });
        const next: ShopHeroFramingViewport = {
          focalX: patch.focalX !== undefined ? snapShopHeroFramingAxis(patch.focalX) : base.focalX,
          focalY: patch.focalY !== undefined ? snapShopHeroFramingAxis(patch.focalY) : base.focalY,
          scale: patch.scale !== undefined ? snapShopHeroFramingScale(patch.scale) : base.scale,
        };
        return next;
      });
      setFramingDirty(true);
      setFramingStatus("idle");
    },
    [activeSlide, resolveSlideFraming],
  );

  const setFramingFromPointer = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!framingEditorOpen) return;
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect?.width || !rect.height) return;
      const pointer = shopHeroFocalFromPointerPosition(event.clientX, event.clientY, rect);
      patchDraftFraming({
        focalX: snapShopHeroFramingAxis(pointer.focalX),
        focalY: snapShopHeroFramingAxis(pointer.focalY),
      });
    },
    [framingEditorOpen, patchDraftFraming],
  );

  function saveFraming() {
    if (!adminAdjust || !activeSlide || !draftFraming || framingStatus === "saving") return;
    setFramingStatus("saving");
    void fetch("/api/admin/shop/hero-framing", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        slideId: activeSlide.id,
        framing: draftFraming,
        viewport: heroCompact ? "mobile" : "desktop",
      }),
    })
      .then((response) => {
        if (!response.ok) {
          setFramingStatus("error");
          return;
        }
        return response.json() as Promise<{ framing?: ShopHeroFramingMap }>;
      })
      .then((payload) => {
        if (!payload?.framing) {
          setFramingStatus("error");
          return;
        }
        setFramingMap(payload.framing);
        setFramingDirty(false);
        setFramingStatus("saved");
        setFramingEditorOpen(false);
        setDraftFraming(null);
      })
      .catch(() => setFramingStatus("error"));
  }

  useEffect(() => {
    if (!framingEditorOpen || !adminAdjust) return;
    const node = heroRef.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      if (!draftFraming) return;
      event.preventDefault();
      const delta = event.deltaY > 0 ? -0.04 : 0.04;
      const base = draftFraming ?? activeResolvedFraming ?? { focalX: 50, focalY: 40, scale: 1 };
      patchDraftFraming({ scale: snapShopHeroFramingScale(base.scale + delta) });
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [activeResolvedFraming, adminAdjust, draftFraming, framingEditorOpen, patchDraftFraming]);

  const goTo = useCallback(
    (index: number) => {
      if (slideCount === 0) return;
      setActiveIndex(((index % slideCount) + slideCount) % slideCount);
    },
    [slideCount],
  );

  const goPrev = useCallback(() => {
    setAutoPlay(false);
    setActiveIndex((current) => slideIndexDelta(-1, slideCount, current));
  }, [slideCount]);

  const goNext = useCallback(() => {
    setAutoPlay(false);
    setActiveIndex((current) => slideIndexDelta(1, slideCount, current));
  }, [slideCount]);

  useEffect(() => {
    if (slideCount <= 1 || !autoPlay) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const id = window.setInterval(() => {
      setActiveIndex((current) => slideIndexDelta(1, slideCount, current));
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(id);
  }, [autoPlay, slideCount]);

  const pauseAuto = useCallback(() => setAutoPlay(false), []);
  const resumeAuto = useCallback(() => {
    if (!framingEditorOpen) setAutoPlay(true);
  }, [framingEditorOpen]);

  return (
    <section
      ref={heroRef}
      className={`dingry-hero ${styles.hero} relative h-[100dvh] w-full shrink-0 overflow-hidden bg-black text-white md:min-h-[700px]`}
      aria-roledescription="carousel"
      aria-label="DINGRY — galerie d’accueil"
      onMouseEnter={pauseAuto}
      onMouseLeave={resumeAuto}
    >
      <svg aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden" focusable="false">
        <defs>
          <linearGradient id="dingry-gold-gradient-hero-nav" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#bf953f" />
            <stop offset="38%" stopColor="#fcf6ba" />
            <stop offset="50%" stopColor="#fbf5b7" />
            <stop offset="62%" stopColor="#fcf6ba" />
            <stop offset="100%" stopColor="#b38728" />
          </linearGradient>
        </defs>
      </svg>
      <div
        ref={stageRef}
        className={cn(
          styles.stage,
          adminAdjust && framingEditorOpen ? styles.framingStageDrag : undefined,
        )}
        aria-live="polite"
        onPointerDown={
          adminAdjust && framingEditorOpen
            ? (event) => {
                if (event.button !== 0) return;
                dragRef.current = true;
                event.currentTarget.setPointerCapture(event.pointerId);
                setFramingFromPointer(event);
              }
            : undefined
        }
        onPointerMove={
          adminAdjust && framingEditorOpen
            ? (event) => {
                if (!dragRef.current) return;
                setFramingFromPointer(event);
              }
            : undefined
        }
        onPointerUp={
          adminAdjust && framingEditorOpen
            ? (event) => {
                dragRef.current = false;
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                  event.currentTarget.releasePointerCapture(event.pointerId);
                }
              }
            : undefined
        }
        onPointerCancel={
          adminAdjust && framingEditorOpen
            ? () => {
                dragRef.current = false;
              }
            : undefined
        }
      >
        {heroSlides.map((slide, index) => {
          const isActive = index === activeIndex;
          const nextIndex = slideCount > 0 ? (activeIndex + 1) % slideCount : 0;
          const shouldMountMedia = isActive || index === nextIndex;
          const framing = effectiveFraming(slide);
          const imageStyle = shopHeroFramingStyle(framing);
          const isSymbolHeroSlide =
            Boolean(slide.symbolHero) && isShopHeroSymbolAssetSrc(slide.src);
          const ambientSrc = isSymbolHeroSlide ? undefined : slide.ambientSrc;
          return (
            <div
              key={slide.id}
              className={`${styles.slide} ${isActive ? styles.slideActive : ""}`}
              aria-hidden={!isActive}
            >
              {!shouldMountMedia ? null : isSymbolHeroSlide ? (
                <div className={styles.brandBandStage}>
                  <div
                    className={styles.symbolFramingWrap}
                    style={shopHeroSymbolFramingStyle(framing)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      decoding={index === 0 ? "sync" : "async"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      draggable={false}
                      className={styles.rtsLogo}
                    />
                  </div>
                </div>
              ) : (
                <>
                  {ambientSrc ? (
                    <>
                      <Image
                        src={ambientSrc}
                        alt=""
                        aria-hidden
                        fill
                        sizes="100vw"
                        className={`${styles.ambientMedia} object-cover`}
                        style={imageStyle}
                      />
                      <div className={styles.ambientScrim} aria-hidden />
                    </>
                  ) : null}
                  {/* eslint-disable-next-line @next/next/no-img-element -- plein écran, cadrage object-position + scale admin */}
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding={index === 0 ? "sync" : "async"}
                    draggable={false}
                    className={`${styles.heroSlideMedia} ${ambientSrc ? styles.foregroundMedia : ""} ${slide.imageClassName}`}
                    style={imageStyle}
                  />
                </>
              )}
              {adminAdjust && framingEditorOpen && isActive ? (
                <>
                  <AdminTuneAlignmentGuides
                    className="dingry-hero-framing-guides"
                    snapThreshold={SHOP_HERO_FRAMING_SNAP_TOLERANCE}
                    horizontal={{
                      value: framing.focalX,
                      snapTo: SHOP_HERO_FRAMING_CENTER,
                      label: "↔ · 50 %",
                    }}
                    vertical={{
                      value: framing.focalY,
                      snapTo: SHOP_HERO_FRAMING_CENTER,
                      label: "↕ · 50 %",
                    }}
                  />
                  <span
                    className="pointer-events-none absolute z-[14] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#FF3D00] shadow-[0_0_0_1px_rgb(0_0_0/0.55)]"
                    style={{ left: `${framing.focalX}%`, top: `${framing.focalY}%` }}
                    aria-hidden
                  />
                </>
              ) : null}
            </div>
          );
        })}
      </div>

      {adminAdjust && framingEditorOpen ? (
        <>
          <div
            className="dingry-admin-draggable-panel pointer-events-auto absolute inset-x-3 top-14 z-[30] max-w-md touch-manipulation space-y-3 rounded-lg border border-[#c9a227]/40 bg-black/88 p-4 sm:inset-x-6 sm:top-16"
            style={heroFramingPanelStyle}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <p
              className="dingry-admin-draggable-panel__handle m-0 text-[10px] uppercase tracking-[0.16em] text-[#c9a227]"
              {...heroFramingDragHandleProps}
            >
              <span className="dingry-admin-draggable-panel__grip mr-1.5" aria-hidden>
                ⠿
              </span>
              Cadrage {heroCompact ? "mobile" : "desktop"} · {activeSlide?.alt ?? "slide"} · glisser
              ici · repères or · aimant 50 %
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[9px] uppercase tracking-[0.14em] text-white/50">
                  Gauche — droite · {draftFraming?.focalX ?? activeResolvedFraming?.focalX ?? 50}%
                </span>
                <input
                  type="range"
                  min={SHOP_HERO_FOCAL_AXIS_MIN}
                  max={SHOP_HERO_FOCAL_AXIS_MAX}
                  step={SHOP_HERO_FOCAL_AXIS_STEP}
                  value={draftFraming?.focalX ?? activeResolvedFraming?.focalX ?? 50}
                  onInput={(event) => {
                    patchDraftFraming({
                      focalX: snapShopHeroFramingAxis(Number(event.currentTarget.value)),
                    });
                  }}
                  className="dingry-footer-shift-range w-full"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[9px] uppercase tracking-[0.14em] text-white/50">
                  Haut — bas · {draftFraming?.focalY ?? activeResolvedFraming?.focalY ?? 40}%
                </span>
                <input
                  type="range"
                  min={SHOP_HERO_FOCAL_AXIS_MIN}
                  max={SHOP_HERO_FOCAL_AXIS_MAX}
                  step={SHOP_HERO_FOCAL_AXIS_STEP}
                  value={draftFraming?.focalY ?? activeResolvedFraming?.focalY ?? 40}
                  onInput={(event) => {
                    patchDraftFraming({
                      focalY: snapShopHeroFramingAxis(Number(event.currentTarget.value)),
                    });
                  }}
                  className="dingry-footer-shift-range w-full"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-[9px] uppercase tracking-[0.14em] text-white/50">
                Zoom · {Math.round((draftFraming?.scale ?? 1) * 100)}%
              </span>
              <input
                type="range"
                min={100}
                max={225}
                step={SHOP_HERO_SCALE_SLIDER_STEP}
                value={Math.round((draftFraming?.scale ?? activeResolvedFraming?.scale ?? 1) * 100)}
                onInput={(event) => {
                  patchDraftFraming({
                    scale: snapShopHeroFramingScale(Number(event.currentTarget.value) / 100),
                  });
                }}
                className="dingry-footer-shift-range w-full"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="h-10 min-w-28 border border-[#c9a227]/70 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c9a227] disabled:opacity-40"
                disabled={framingStatus === "saving" || !framingDirty}
                onClick={() => saveFraming()}
              >
                {framingStatus === "saving" ? "Enregistrement…" : "Enregistrer"}
              </button>
              <button
                type="button"
                className="h-10 border border-white/20 px-4 text-[10px] uppercase tracking-[0.12em] text-white/70"
                onClick={() => {
                  setFramingEditorOpen(false);
                  setDraftFraming(null);
                  setFramingDirty(false);
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        </>
      ) : null}

      {adminAdjust && !framingEditorOpen ? (
        <>
          <button
            type="button"
            className="pointer-events-auto absolute right-3 top-14 z-[30] inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/70 text-[#c9a227] sm:right-6 sm:top-16"
            aria-label="Régler le cadrage du hero (slide visible)"
            onClick={() => openFramingEditor()}
          >
            <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
          <button
            type="button"
            className="pointer-events-auto absolute bottom-24 right-3 z-[30] inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/70 text-[#c9a227] sm:right-6 md:bottom-28"
            aria-label="Régler le cadrage du hero (bas)"
            onClick={() => openFramingEditor()}
          >
            <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
        </>
      ) : null}

      {slideCount > 1 ? (
        <>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navBtnPrev} dingry-luxe-gold-frame dingry-luxe-gold-frame--strong dingry-nav-custom-tab dingry-interactive-luxe`}
            onClick={goPrev}
            aria-label="Image précédente"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
              <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navBtnNext} dingry-luxe-gold-frame dingry-luxe-gold-frame--strong dingry-nav-custom-tab dingry-interactive-luxe`}
            onClick={goNext}
            aria-label="Image suivante"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden>
              <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className={styles.dots} role="tablist" aria-label="Choisir une image du hero">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Afficher ${slide.alt}`}
                className={`${styles.dot} ${index === activeIndex ? styles.dotActive : ""}`}
                onClick={() => {
                  pauseAuto();
                  goTo(index);
                }}
              />
            ))}
          </div>
        </>
      ) : null}

      {onDiscoverCollection ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center pb-10 md:pb-14">
          <button
            type="button"
            onClick={onDiscoverCollection}
            className="dingry-gold-pill-btn dingry-nav-custom-tab dingry-interactive-luxe pointer-events-auto max-w-[min(92vw,22rem)] rounded-full px-4 py-3 text-[9px] font-semibold tracking-[0.2em] uppercase sm:max-w-none sm:px-6 sm:text-[10px] sm:tracking-[0.28em]"
          >
            <span className="gold-text line-clamp-1">{t("cart.drawer.discoverCollection")}</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
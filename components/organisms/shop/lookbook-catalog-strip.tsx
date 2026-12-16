"use client";

import { SlidersHorizontal, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { ShopProduct } from "@/lib/catalog";
import { parseLookbookProductId } from "@/lib/lookbook-product-link";
import {
  buildLookbookMatrix,
  collageSlotForIndex,
  isLookbookVideoUrl,
  lookbookStageMinHeightCss,
  LOOKBOOK_MATRIX_SLOT_COUNT,
  LOOKBOOK_PHONE_TILT_DEG,
  lookbookSlotDepthScale,
  lookbookSlotParallaxMul,
  lookbookSlotTiltDeg,
  partitionLookbookMontage,
  resolveLookbookPieceStyle,
} from "@/lib/lookbook-moodboard";
import { useTranslation } from "@/hooks/use-translation";
import { LookbookLightbox } from "@/components/organisms/shop/lookbook-lightbox";
import { CATALOG_BRAND_BAND_LOGO_ASSETS } from "@/lib/catalog-brand-logos";
import { ADMIN_STOREFRONT_PENCIL_BTN_CLASS } from "@/components/molecules/shop/admin-storefront-copy-panel";
import {
  adminSmartTuneSaveLabel,
  BannerAdminSmartTunePanel,
  BannerAdminTunePanelBridge,
  adminTuneHostClass,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import { AdminTuneAlignmentGuides } from "@/components/molecules/shop/admin-tune-alignment-guides";
import { useLookbookHeaderShiftAdmin } from "@/components/organisms/shop/hooks/use-lookbook-header-shift-admin";
import type { LookbookHeaderTargetId } from "@/lib/lookbook-header-shift";
import { DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS } from "@/lib/admin-tune-responsive-shift";
import { LookbookCollageAdminSlotBadge } from "@/components/molecules/shop/lookbook-collage-admin-slot-badge";
import {
  formatLookbookCollageSlotId,
  LOOKBOOK_PHONE_COLLAGE_SLOT_ID,
  lookbookCrmListNumberBySlideId,
} from "@/lib/lookbook-collage-slot";
import { cn } from "@/lib/utils";
import styles from "./lookbook-catalog-strip.module.css";

export type LookbookSlide = {
  id: string;
  title: string;
  caption: string;
  image: string;
  frameStyle?: "bare" | "archive" | "polaroid";
  pieceAspect?: "portrait" | "square" | "landscape";
};

type LookbookLoadState = "idle" | "ready" | "error";

type LookbookCatalogStripProps = {
  products?: readonly ShopProduct[];
  onOpenProduct?: (product: ShopProduct) => void;
  adminAdjust?: boolean;
};

const LOOKBOOK_MOBILE_MATRIX_MEDIA = "(max-width: 767px)";

function subscribeLookbookMobileMatrix(onStoreChange: () => void) {
  const mq = window.matchMedia(LOOKBOOK_MOBILE_MATRIX_MEDIA);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getLookbookMobileMatrix() {
  return window.matchMedia(LOOKBOOK_MOBILE_MATRIX_MEDIA).matches;
}

/** Matrice défilante · mobile uniquement (≤767px). Desktop = collage éditorial dans le shell. */
function useLookbookMobileMatrix() {
  return useSyncExternalStore(
    subscribeLookbookMobileMatrix,
    getLookbookMobileMatrix,
    () => false,
  );
}

function pieceHoverLabel(
  slide: LookbookSlide,
  product: ShopProduct | null,
  shopTheLook: string,
): string {
  if (product) return shopTheLook;
  const caption = slide.caption.trim();
  if (caption && !/^(product:\s*)?\d+$/i.test(caption)) return caption;
  return slide.title;
}

type LookbookCollageMatrixSlotsProps = {
  collageSlides: readonly LookbookSlide[];
  crmListBySlideId: ReadonlyMap<string, number>;
  adminAdjust: boolean;
  onLightbox: (slide: LookbookSlide) => void;
  resolveProduct: (slide: LookbookSlide) => ShopProduct | null;
  shopTheLookLabel: string;
};

function lookbookCollageSlotStyle(slotIndex: number, slot: ReturnType<typeof collageSlotForIndex>) {
  return {
    top: slot.top,
    left: slot.left,
    width: slot.width,
    zIndex: slot.zIndex,
    ["--lookbook-parallax" as string]: `${slot.parallax}px`,
    ["--lookbook-parallax-mul" as string]: `${lookbookSlotParallaxMul(slot.zIndex)}`,
    ["--lookbook-tilt" as string]: `${lookbookSlotTiltDeg(slotIndex)}deg`,
    ["--lookbook-depth-scale" as string]: `${lookbookSlotDepthScale(slot.zIndex)}`,
  };
}

function LookbookCollageMatrixSlots({
  collageSlides,
  crmListBySlideId,
  adminAdjust,
  onLightbox,
  resolveProduct,
  shopTheLookLabel,
}: LookbookCollageMatrixSlotsProps) {
  return (
    <>
      {buildLookbookMatrix(collageSlides).map(({ slotIndex, slide }, renderIndex) => {
        const slotId = formatLookbookCollageSlotId(slotIndex);
        const slot = collageSlotForIndex(slotIndex, LOOKBOOK_MATRIX_SLOT_COUNT);
        const piece = resolveLookbookPieceStyle(slot, {
          frameStyle: slide?.frameStyle ?? null,
          pieceAspect: slide?.pieceAspect ?? null,
        });
        const isPlaceholder = slide === null;
        const slotStyle = lookbookCollageSlotStyle(slotIndex, slot);
        const slotDataAttrs = {
          "data-slot-id": slotId,
          ...(slide ? { "data-lookbook-slide-id": slide.id } : {}),
        };

        if (isPlaceholder) {
          if (adminAdjust) {
            return (
              <div
                key={`lookbook-slot-${slotIndex}`}
                className={styles.collagePiece}
                data-placeholder="true"
                data-admin-slot="true"
                data-aspect={piece.aspect}
                data-frame={piece.frame}
                data-video-encart={piece.videoEncart ? "true" : undefined}
                style={slotStyle}
                aria-label="Emplacement lookbook vide"
                {...slotDataAttrs}
              >
                <span className={styles.collageInner}>
                  <span className={styles.collagePlaceholderSurface} />
                </span>
              </div>
            );
          }

          return (
            <div
              key={`lookbook-slot-${slotIndex}`}
              className={styles.collagePiece}
              data-placeholder="true"
              data-aspect={piece.aspect}
              data-frame={piece.frame}
              data-video-encart={piece.videoEncart ? "true" : undefined}
              style={slotStyle}
              aria-hidden
              {...slotDataAttrs}
            >
              <span className={styles.collageInner}>
                <span className={styles.collagePlaceholderSurface} />
              </span>
            </div>
          );
        }

        const isVideo = isLookbookVideoUrl(slide.image);
        const linkedProduct = resolveProduct(slide);
        const hoverLabel = pieceHoverLabel(slide, linkedProduct, shopTheLookLabel);
        const collageInner = (
          <span className={styles.collageInner}>
            {adminAdjust && crmListBySlideId.has(slide.id) ? (
              <LookbookCollageAdminSlotBadge
                crmListNumber={crmListBySlideId.get(slide.id)!}
                slideId={slide.id}
                mediaUrl={slide.image}
              />
            ) : null}
            {isVideo ? (
              <LookbookMoodboardVideo
                className={styles.collageMedia ?? ""}
                src={slide.image}
                title={slide.title}
              />
            ) : (
              <img
                className={styles.collageMedia}
                src={slide.image}
                alt=""
                loading={renderIndex < 4 ? "eager" : "lazy"}
                decoding="async"
              />
            )}
            <span className={styles.pieceTag}>{hoverLabel}</span>
          </span>
        );

        if (adminAdjust) {
          return (
            <div
              key={slide.id}
              className={styles.collagePiece}
              data-aspect={piece.aspect}
              data-frame={piece.frame}
              data-video-encart={piece.videoEncart ? "true" : undefined}
              style={slotStyle}
              onClick={() => onLightbox(slide)}
              aria-label={slide.title}
              {...slotDataAttrs}
            >
              {collageInner}
            </div>
          );
        }

        return (
          <button
            key={slide.id}
            type="button"
            className={styles.collagePiece}
            data-aspect={piece.aspect}
            data-frame={piece.frame}
            data-video-encart={piece.videoEncart ? "true" : undefined}
            style={slotStyle}
            onClick={() => onLightbox(slide)}
            aria-label={slide.title}
            {...slotDataAttrs}
          >
            {collageInner}
          </button>
        );
      })}
    </>
  );
}

function LookbookPhoneAdminSlotBadge({
  adminAdjust,
  slideId,
  crmListNumber,
  mediaUrl,
}: {
  adminAdjust: boolean;
  slideId?: string | null;
  crmListNumber?: number;
  mediaUrl?: string | null;
}) {
  if (!adminAdjust || !slideId || crmListNumber === undefined) return null;
  return (
    <LookbookCollageAdminSlotBadge
      crmListNumber={crmListNumber}
      slideId={slideId}
      mediaUrl={mediaUrl}
    />
  );
}

/** Vidéo collage : lecture au survol ou quand la tuile est au centre du viewport. */
function LookbookMoodboardVideo({
  src,
  title,
  className,
}: {
  src: string;
  title: string;
  className: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hoverRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const syncPlayback = (inView: boolean) => {
      if (hoverRef.current) {
        void video.play().catch(() => undefined);
        return;
      }
      if (inView) void video.play().catch(() => undefined);
      else video.pause();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        syncPlayback(entry.isIntersecting && entry.intersectionRatio >= 0.42);
      },
      { threshold: [0, 0.42, 0.65] },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      className={className}
      src={src}
      muted
      playsInline
      loop
      preload="none"
      aria-label={title}
      onMouseEnter={() => {
        hoverRef.current = true;
        void videoRef.current?.play().catch(() => undefined);
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        const node = videoRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const focusY = rect.top + rect.height * 0.5;
        const inBand = focusY > window.innerHeight * 0.28 && focusY < window.innerHeight * 0.72;
        if (!inBand) node.pause();
      }}
    />
  );
}

/** Section lookbook éditorial — moodboard, cadre vidéo 9:16, lightbox. */
export function LookbookCatalogStrip({
  products = [],
  onOpenProduct,
  adminAdjust = false,
}: LookbookCatalogStripProps) {
  const { t } = useTranslation();
  const headerShift = useLookbookHeaderShiftAdmin(adminAdjust);
  const [slides, setSlides] = useState<LookbookSlide[]>([]);
  const [loadState, setLoadState] = useState<LookbookLoadState>("idle");
  const [heroMuted, setHeroMuted] = useState(true);
  const [lightboxSlide, setLightboxSlide] = useState<LookbookSlide | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const matrixOuterRef = useRef<HTMLDivElement>(null);
  const mobileMatrix = useLookbookMobileMatrix();

  const productById = useMemo(() => {
    const map = new Map<number, ShopProduct>();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  const crmListBySlideId = useMemo(() => lookbookCrmListNumberBySlideId(slides), [slides]);

  const resolveProduct = useCallback(
    (slide: LookbookSlide): ShopProduct | null => {
      const id = parseLookbookProductId(slide.caption);
      if (id === null) return null;
      return productById.get(id) ?? null;
    },
    [productById],
  );

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const response = await fetch("/api/lookbook");
        if (!response.ok) {
          if (!cancelled) setLoadState("error");
          return;
        }
        const data = (await response.json()) as { slides?: LookbookSlide[] };
        if (cancelled) return;
        setSlides(Array.isArray(data.slides) ? data.slides.filter((s) => s.image?.trim()) : []);
        setLoadState("ready");
      } catch {
        if (!cancelled) setLoadState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.muted = heroMuted;
    if (!heroMuted) {
      void video.play().catch(() => {
        setHeroMuted(true);
      });
    }
  }, [heroMuted]);

  /** Défilement horizontal auto (mobile scroll) · pause au survol / toucher. */
  useEffect(() => {
    if (loadState !== "ready" || !mobileMatrix) return;
    const outer = matrixOuterRef.current;
    if (!outer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mobileQuery = window.matchMedia("(max-width: 767px)");
    let rafId = 0;
    let direction = 1;
    let hoverPaused = false;
    let inView = false;
    let userPausedUntil = 0;

    const tick = () => {
      if (mobileQuery.matches && inView && Date.now() > userPausedUntil && !hoverPaused) {
        const maxScroll = outer.scrollWidth - outer.clientWidth;
        if (maxScroll > 8) {
          outer.scrollLeft += direction * 0.5;
          if (outer.scrollLeft >= maxScroll - 1) direction = -1;
          else if (outer.scrollLeft <= 1) direction = 1;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const pauseForUser = () => {
      userPausedUntil = Date.now() + 4500;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.18 },
    );
    observer.observe(outer);

    const onPointerEnter = () => {
      hoverPaused = true;
    };
    const onPointerLeave = () => {
      hoverPaused = false;
    };

    outer.addEventListener("pointerdown", pauseForUser, { passive: true });
    outer.addEventListener("wheel", pauseForUser, { passive: true });
    outer.addEventListener("pointerenter", onPointerEnter);
    outer.addEventListener("pointerleave", onPointerLeave);

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      outer.removeEventListener("pointerdown", pauseForUser);
      outer.removeEventListener("wheel", pauseForUser);
      outer.removeEventListener("pointerenter", onPointerEnter);
      outer.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [loadState, mobileMatrix, slides.length]);

  if (loadState === "ready" && slides.length === 0) return null;
  if (loadState === "error") return null;

  const { phoneSlide, collageSlides } = partitionLookbookMontage(slides);
  const phoneIsVideo = phoneSlide ? isLookbookVideoUrl(phoneSlide.image) : false;
  const lightboxSlides = phoneSlide ? [phoneSlide, ...collageSlides] : collageSlides;
  const lightboxProduct = lightboxSlide ? resolveProduct(lightboxSlide) : null;

  return (
    <section
      className={`dingry-lookbook-band dingry-gold-rule-top scroll-mt-28 relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] overflow-x-visible py-16 md:py-20 ${styles.band}`}
    >
      <div
        className={cn(
          styles.shell,
          adminTuneHostClass(adminAdjust && headerShift.shiftEditorOpen),
        )}
      >
        {adminAdjust && !headerShift.shiftEditorOpen ? (
          <button
            type="button"
            className={cn(ADMIN_STOREFRONT_PENCIL_BTN_CLASS, styles.headerTuneTrigger)}
            aria-label="Régler le surtitre, le logo et le titre lookbook"
            onClick={() => headerShift.setShiftEditorOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
        ) : null}
        <header className={styles.header}>
          <p
            className={cn(
              DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS,
              "dingry-gold-foil-text dingry-catalog-collection-eyebrow m-0",
              styles.eyebrow,
              styles.headerShift,
            )}
            style={headerShift.shiftBlockStyle("eyebrow")}
          >
            {t("lookbookTeaser.eyebrow")}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- asset marque local */}
          <img
            src={CATALOG_BRAND_BAND_LOGO_ASSETS.dingry}
            alt={t("lookbookTeaser.brandLine")}
            className={cn(DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS, styles.brandMarkLogo, styles.headerShift)}
            style={headerShift.shiftBlockStyle("logo")}
            decoding="async"
          />
          <div className={styles.editorialRule} aria-hidden />
          <h2
            className={cn(
              DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS,
              "dingry-gold-foil-text",
              styles.subtitleHeading,
              styles.headerShift,
            )}
            style={headerShift.shiftBlockStyle("subtitle")}
          >
            <span>{t("lookbookTeaser.titleLine1")}</span>
            <span className={styles.subtitleSep} aria-hidden>
              {" "}
              /{" "}
            </span>
            <span>{t("lookbookTeaser.titleLine2")}</span>
          </h2>
        </header>
        {adminAdjust && headerShift.shiftEditorOpen ? (
          <>
            <AdminTuneAlignmentGuides className={styles.headerTuneGuides} horizontal={{ value: 0, snapTo: 0 }} />
            <BannerAdminTunePanelBridge dragKey="lookbook-header-shift">
              <BannerAdminSmartTunePanel
                hint="En-tête lookbook · repères or · aimant ±10 px"
                modules={headerShift.shiftModules}
                activeId={headerShift.activeTarget}
                onSelect={(id) => headerShift.setActiveTarget(id as LookbookHeaderTargetId)}
                primaryNudgeMode="gaucheDroite"
                secondaryNudgeMode="hautBas"
                secondarySlider={headerShift.secondarySlider}
                onSave={headerShift.saveShift}
                onUndo={headerShift.revertShiftToOpen}
                undoDisabled={headerShift.undoDisabled}
                onReset={headerShift.resetShift}
                onClose={() => headerShift.setShiftEditorOpen(false)}
                saveDisabled={!headerShift.shiftDirty && headerShift.shiftStatus !== "error"}
                saving={headerShift.shiftStatus === "saving"}
                saveLabel={adminSmartTuneSaveLabel(headerShift.shiftDirty, headerShift.shiftStatus)}
              />
            </BannerAdminTunePanelBridge>
          </>
        ) : null}

        {loadState === "idle" && !mobileMatrix ? (
          <div className={styles.skeletonStage} aria-hidden>
            <div className={styles.skeletonPhone} />
            <div
              className={styles.skeletonTile}
              style={{ top: "10%", left: "34%", width: "22%", aspectRatio: "3/4" }}
            />
            <div
              className={styles.skeletonTile}
              style={{ top: "38%", left: "56%", width: "26%", aspectRatio: "4/3" }}
            />
          </div>
        ) : null}

        {loadState === "ready" && !mobileMatrix && (phoneSlide || collageSlides.length > 0) ? (
          <div
            className={styles.stage}
            data-lookbook-matrix="true"
            aria-label={t("lookbookTeaser.subtitle")}
            style={{
              minHeight: lookbookStageMinHeightCss(
                collageSlides.length,
                true,
                true,
              ),
            }}
          >
            <div
              className={styles.phoneAnchor}
              style={{ ["--lookbook-phone-tilt" as string]: `${LOOKBOOK_PHONE_TILT_DEG}deg` }}
            >
              <div
                className={styles.phoneFrame}
                data-slot-id={LOOKBOOK_PHONE_COLLAGE_SLOT_ID}
                {...(phoneSlide ? { "data-lookbook-slide-id": phoneSlide.id } : {})}
              >
                <LookbookPhoneAdminSlotBadge
                  adminAdjust={adminAdjust}
                  slideId={phoneSlide?.id}
                  crmListNumber={
                    phoneSlide?.id ? crmListBySlideId.get(phoneSlide.id) : undefined
                  }
                  mediaUrl={phoneSlide?.image}
                />
                <div className={styles.phoneInner}>
                  {phoneSlide ? (
                    phoneIsVideo ? (
                      <video
                        ref={heroVideoRef}
                        className={styles.phoneMedia}
                        src={phoneSlide.image}
                        muted
                        playsInline
                        loop
                        autoPlay
                        preload="metadata"
                        aria-label={phoneSlide.title}
                      />
                    ) : (
                      <button
                        type="button"
                        className="block w-full border-0 bg-transparent p-0"
                        onClick={() => setLightboxSlide(phoneSlide)}
                        aria-label={phoneSlide.title}
                      >
                        <img
                          className={styles.phoneMedia}
                          src={phoneSlide.image}
                          alt={phoneSlide.title}
                          loading="eager"
                          decoding="async"
                        />
                      </button>
                    )
                  ) : (
                    <div className={styles.phonePlaceholderSurface} aria-hidden />
                  )}
                  {phoneSlide && phoneIsVideo ? (
                    <button
                      type="button"
                      className={styles.audioToggle}
                      aria-pressed={!heroMuted}
                      aria-label={
                        heroMuted ? t("lookbookTeaser.unmuteAria") : t("lookbookTeaser.muteAria")
                      }
                      onClick={() => setHeroMuted((muted) => !muted)}
                    >
                      {heroMuted ? (
                        <VolumeX size={15} strokeWidth={1.5} aria-hidden />
                      ) : (
                        <Volume2 size={15} strokeWidth={1.5} aria-hidden />
                      )}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <LookbookCollageMatrixSlots
              collageSlides={collageSlides}
              crmListBySlideId={crmListBySlideId}
              adminAdjust={adminAdjust}
              onLightbox={setLightboxSlide}
              resolveProduct={resolveProduct}
              shopTheLookLabel={t("lookbookTeaser.shopTheLook")}
            />
          </div>
        ) : null}
      </div>

      {loadState === "idle" && mobileMatrix ? (
        <div className={styles.matrixOuter} aria-hidden>
          <div className={styles.skeletonStage}>
            <div className={styles.skeletonPhone} />
            <div
              className={styles.skeletonTile}
              style={{ top: "10%", left: "34%", width: "22%", aspectRatio: "3/4" }}
            />
            <div
              className={styles.skeletonTile}
              style={{ top: "38%", left: "56%", width: "26%", aspectRatio: "4/3" }}
            />
          </div>
        </div>
      ) : null}

      {loadState === "ready" && mobileMatrix && (phoneSlide || collageSlides.length > 0) ? (
        <div
          ref={matrixOuterRef}
          className={styles.matrixOuter}
          data-mobile-matrix="true"
          data-lookbook-canvas="true"
          data-lookbook-auto="true"
        >
          <div
            className={styles.stage}
            data-lookbook-matrix="true"
            aria-label={t("lookbookTeaser.subtitle")}
            style={{
              minHeight: lookbookStageMinHeightCss(
                collageSlides.length,
                true,
                true,
              ),
            }}
          >
            <div
              className={styles.phoneAnchor}
              style={{ ["--lookbook-phone-tilt" as string]: `${LOOKBOOK_PHONE_TILT_DEG}deg` }}
              aria-hidden={false}
            >
              <div
                className={styles.phoneFrame}
                data-slot-id={LOOKBOOK_PHONE_COLLAGE_SLOT_ID}
                {...(phoneSlide ? { "data-lookbook-slide-id": phoneSlide.id } : {})}
              >
                <LookbookPhoneAdminSlotBadge
                  adminAdjust={adminAdjust}
                  slideId={phoneSlide?.id}
                  crmListNumber={
                    phoneSlide?.id ? crmListBySlideId.get(phoneSlide.id) : undefined
                  }
                  mediaUrl={phoneSlide?.image}
                />
                <div className={styles.phoneInner}>
                  {phoneSlide ? (
                    phoneIsVideo ? (
                      <video
                        ref={heroVideoRef}
                        className={styles.phoneMedia}
                        src={phoneSlide.image}
                        muted
                        playsInline
                        loop
                        autoPlay
                        preload="metadata"
                        aria-label={phoneSlide.title}
                      />
                    ) : (
                      <button
                        type="button"
                        className="block w-full border-0 bg-transparent p-0"
                        onClick={() => setLightboxSlide(phoneSlide)}
                        aria-label={phoneSlide.title}
                      >
                        <img
                          className={styles.phoneMedia}
                          src={phoneSlide.image}
                          alt={phoneSlide.title}
                          loading="eager"
                          decoding="async"
                        />
                      </button>
                    )
                  ) : (
                    <div className={styles.phonePlaceholderSurface} aria-hidden />
                  )}
                  {phoneSlide && phoneIsVideo ? (
                    <button
                      type="button"
                      className={styles.audioToggle}
                      aria-pressed={!heroMuted}
                      aria-label={
                        heroMuted ? t("lookbookTeaser.unmuteAria") : t("lookbookTeaser.muteAria")
                      }
                      onClick={() => setHeroMuted((muted) => !muted)}
                    >
                      {heroMuted ? (
                        <VolumeX size={15} strokeWidth={1.5} aria-hidden />
                      ) : (
                        <Volume2 size={15} strokeWidth={1.5} aria-hidden />
                      )}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <LookbookCollageMatrixSlots
              collageSlides={collageSlides}
              crmListBySlideId={crmListBySlideId}
              adminAdjust={adminAdjust}
              onLightbox={setLightboxSlide}
              resolveProduct={resolveProduct}
              shopTheLookLabel={t("lookbookTeaser.shopTheLook")}
            />
          </div>
        </div>
      ) : null}

      <LookbookLightbox
        open={lightboxSlide !== null}
        slide={lightboxSlide}
        slides={lightboxSlides}
        product={lightboxProduct}
        closeLabel={t("lookbookTeaser.closeLightboxAria")}
        viewProductLabel={t("lookbookTeaser.viewProduct")}
        prevSlideLabel={t("lookbookTeaser.prevSlideAria")}
        nextSlideLabel={t("lookbookTeaser.nextSlideAria")}
        onClose={() => setLightboxSlide(null)}
        onSelectSlide={setLightboxSlide}
        onOpenProduct={onOpenProduct}
      />
    </section>
  );
}
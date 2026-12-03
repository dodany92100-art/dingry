"use client";

import { useMemo } from "react";
import type { AdminLookbookSlideView } from "@/lib/admin/types";
import {
  buildLookbookMatrix,
  collageSlotForIndex,
  isLookbookVideoUrl,
  LOOKBOOK_MATRIX_SLOT_COUNT,
  partitionLookbookMontage,
  resolveLookbookPieceStyle,
} from "@/lib/lookbook-moodboard";
import { CATALOG_BRAND_BAND_LOGO_ASSETS } from "@/lib/catalog-brand-logos";
import styles from "./lookbook-site-preview.module.css";

type LookbookSitePreviewProps = {
  slides: readonly AdminLookbookSlideView[];
};

/** Aperçu miniature du moodboard vitrine (ordre boutique). */
export function LookbookSitePreview({ slides }: LookbookSitePreviewProps) {
  const ordered = useMemo(
    () => [...slides].filter((slide) => slide.imageUrl.trim()).sort((a, b) => a.sortOrder - b.sortOrder),
    [slides],
  );

  const montageRows = useMemo(
    () =>
      ordered.map((slide) => ({
        ...slide,
        image: slide.imageUrl,
        frameStyle: slide.frameStyle ?? undefined,
        pieceAspect: slide.pieceAspect ?? undefined,
      })),
    [ordered],
  );

  const { phoneSlide, collageSlides: collage } = partitionLookbookMontage(montageRows);

  if (!phoneSlide && collage.length === 0) {
    return (
      <div className={`${styles.frame} px-4 py-10 text-center text-[11px] text-white/40`}>
        Aperçu boutique — ajoutez un visuel pour prévisualiser le moodboard.
      </div>
    );
  }

  return (
    <div className={styles.frame} aria-label="Aperçu lookbook sur la boutique">
      <header className={styles.header}>
        <div className={styles.headerLogoCenter} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- aligné vitrine */}
          <img
            src={CATALOG_BRAND_BAND_LOGO_ASSETS.dingry}
            alt="DINGRY Paris"
            className={styles.brandMarkLogo}
            decoding="async"
          />
        </div>
        <div className={styles.headerTitles}>
          <p className={styles.eyebrow}>Lookbook</p>
          <p className={styles.titleHeading}>Lookbook - Archives</p>
        </div>
      </header>
      <div className={styles.stage}>
        {phoneSlide ? (
          <figure className={styles.hero}>
            <span className={styles.heroBadge}>{isLookbookVideoUrl(phoneSlide.imageUrl) ? "Vidéo" : "9:16"}</span>
            {isLookbookVideoUrl(phoneSlide.imageUrl) ? (
              <video
                className={styles.heroMedia}
                src={phoneSlide.imageUrl}
                muted
                playsInline
                loop
                autoPlay
                preload="metadata"
                aria-label={phoneSlide.title}
              />
            ) : (
              <img className={styles.heroMedia} src={phoneSlide.imageUrl} alt="" decoding="async" />
            )}
          </figure>
        ) : null}
        {buildLookbookMatrix(collage).map(({ slotIndex, slide }, renderIndex) => {
          const slot = collageSlotForIndex(slotIndex, LOOKBOOK_MATRIX_SLOT_COUNT);
          const piece = resolveLookbookPieceStyle(slot, {
            frameStyle: slide?.frameStyle ?? null,
            pieceAspect: slide?.pieceAspect ?? null,
          });
          const aspectRatio = piece.videoEncart
            ? "9 / 16"
            : piece.aspect === "portrait"
              ? "3 / 4"
              : piece.aspect === "square"
                ? "1 / 1"
                : "4 / 3";
          if (!slide) {
            return (
              <figure
                key={`preview-slot-${slotIndex}`}
                className={`${styles.tile} ${styles.tilePlaceholder}`}
                data-frame={piece.frame}
                style={{
                  top: slot.top,
                  left: slot.left,
                  width: slot.width,
                  aspectRatio,
                  zIndex: slot.zIndex,
                }}
                aria-hidden
              />
            );
          }
          const isVideo = isLookbookVideoUrl(slide.image);
          return (
            <figure
              key={slide.id}
              className={styles.tile}
              data-frame={piece.frame}
              style={{
                top: slot.top,
                left: slot.left,
                width: slot.width,
                aspectRatio,
                zIndex: slot.zIndex,
              }}
            >
              <span className={styles.badge}>{renderIndex + (phoneSlide ? 2 : 1)}</span>
              {isVideo ? (
                <video
                  className={styles.tileMedia}
                  src={slide.image}
                  muted
                  playsInline
                  loop
                  autoPlay
                  preload="metadata"
                  aria-label={slide.title}
                />
              ) : (
                <img className={styles.tileMedia} src={slide.image} alt="" loading="lazy" decoding="async" />
              )}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
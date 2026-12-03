"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { SlidersHorizontal } from "lucide-react";
import {
  ADMIN_STOREFRONT_PENCIL_BTN_CLASS,
} from "@/components/molecules/shop/admin-storefront-copy-panel";
import {
  BannerAdminSmartTunePanel,
  type BannerAdminTuneModule,
} from "@/components/molecules/shop/banner-admin-smart-tune-panel";
import type { OpenCustomOptions } from "@/lib/shop/atelier-open-options";
import {
  ATELIER_VITRINE_COPY_SHELL_CLASS,
  CATALOG_SCROLL_OFFSET_CLASS,
  DINGRY_SECTION_SCROLL_OFFSET_CLASS,
} from "@/components/organisms/shop/catalog-layout";
import { bannerObjectPosition } from "@/lib/catalog-perso-banner-focus";
import { resolveAtelierSectionHero, type ShopAtelierCustomConfig } from "@/lib/atelier-custom-config";
import {
  ATELIER_HERO_HARBOR_SHIFT_MAX,
  ATELIER_HERO_HARBOR_SHIFT_MIN,
  clampAtelierHeroHarborShift,
  DEFAULT_ATELIER_HERO_HARBOR_SHIFT,
  normalizeAtelierHeroHarborShift,
  atelierHeroHarborShiftStyle,
  type AtelierHeroHarborShift,
} from "@/lib/atelier-hero-harbor-shift";
import { DINGRY_LOGO_MONDE_CITIES_SRC } from "@/lib/dingry-brand";
import { useTranslation } from "@/hooks/use-translation";

type AtelierCustomSectionProps = {
  config?: ShopAtelierCustomConfig;
  onOpenCustom: (options?: OpenCustomOptions) => void;
  /** Curseurs logo / CTA hero, réservés à la session admin. */
  adminAdjust?: boolean;
};

export function AtelierCustomSection({
  config,
  onOpenCustom,
  adminAdjust = false,
}: AtelierCustomSectionProps) {
  const { t } = useTranslation();
  const [harborShift, setHarborShift] = useState<AtelierHeroHarborShift>(DEFAULT_ATELIER_HERO_HARBOR_SHIFT);
  const [shiftStatus, setShiftStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [shiftDirty, setShiftDirty] = useState(false);
  const [shiftEditorOpen, setShiftEditorOpen] = useState(false);
  const [shiftActiveKey, setShiftActiveKey] = useState<keyof AtelierHeroHarborShift>("logoX");
  const shiftRef = useRef<AtelierHeroHarborShift>(DEFAULT_ATELIER_HERO_HARBOR_SHIFT);
  const shiftTouchedRef = useRef(false);

  useEffect(() => {
    void import("@/components/organisms/shop/personalize-modal");
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/atelier-hero-shift")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: Partial<AtelierHeroHarborShift> | null) => {
        if (cancelled || !data || shiftTouchedRef.current) return;
        const next = normalizeAtelierHeroHarborShift(data);
        shiftRef.current = next;
        setHarborShift(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function updateHarborShift(key: keyof AtelierHeroHarborShift, value: number) {
    const next = { ...shiftRef.current, [key]: clampAtelierHeroHarborShift(value) };
    shiftTouchedRef.current = true;
    shiftRef.current = next;
    setHarborShift(next);
    setShiftDirty(true);
    setShiftStatus("idle");
  }

  function resetHarborShift() {
    if (shiftStatus === "saving") return;
    shiftTouchedRef.current = true;
    shiftRef.current = DEFAULT_ATELIER_HERO_HARBOR_SHIFT;
    setHarborShift(DEFAULT_ATELIER_HERO_HARBOR_SHIFT);
    setShiftDirty(true);
    setShiftStatus("idle");
  }

  const harborShiftModules = useMemo((): BannerAdminTuneModule[] => {
    const labels: Record<keyof AtelierHeroHarborShift, string> = {
      logoX: "Logo ↔",
      logoY: "Logo ↕",
      ctaX: "CUSTOM ↔",
      ctaY: "CUSTOM ↕",
    };
    return (Object.keys(DEFAULT_ATELIER_HERO_HARBOR_SHIFT) as (keyof AtelierHeroHarborShift)[]).map(
      (key) => ({
        id: key,
        label: labels[key],
        value: harborShift[key],
        min: ATELIER_HERO_HARBOR_SHIFT_MIN,
        max: ATELIER_HERO_HARBOR_SHIFT_MAX,
        step: 1,
        valueLabel: `${labels[key]} · ${harborShift[key]}px`,
        ariaLabel: labels[key],
        onChange: (value: number) => updateHarborShift(key, value),
      }),
    );
  }, [harborShift]);

  function saveHarborShift() {
    if (!adminAdjust || shiftStatus === "saving") return;
    setShiftStatus("saving");
    void fetch("/api/admin/shop/atelier-hero-shift", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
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

  const title = t("atelier.sectionTitle");
  const lead = t("atelier.sectionLead");
  const eyebrow = t("atelier.sectionEyebrow");
  const headline = t("atelier.sectionHeadline");
  const body = t("atelier.sectionBody");
  const tagline = t("atelier.sectionTagline");
  const surchargeNote = t("atelier.sectionSurcharge");
  const cta = t("atelier.banner.cta");
  const sectionHero = resolveAtelierSectionHero(config?.sectionHero);

  const harborStyle = atelierHeroHarborShiftStyle(harborShift) as CSSProperties;

  if (config && !config.enabled) return null;

  return (
    <>
      <section
        id="atelier-custom-editorial"
        aria-labelledby="atelier-custom-headline"
        className={`dingry-atelier-editorial dingry-gold-rule-top bg-black text-white ${DINGRY_SECTION_SCROLL_OFFSET_CLASS} relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] pt-4 pb-8 md:pt-5 md:pb-10`}
      >
        <div className={`${ATELIER_VITRINE_COPY_SHELL_CLASS} flex flex-col gap-5 md:gap-6`}>
          <div className="flex flex-col gap-4 md:gap-5">
            <p className="dingry-section-eyebrow dingry-atelier-editorial__eyebrow m-0">{eyebrow}</p>
            <h3
              id="atelier-custom-headline"
              className={`dingry-typo-street dingry-typo-street--md ${CATALOG_SCROLL_OFFSET_CLASS} m-0 pb-3 text-white md:pb-4`}
            >
              {headline}
            </h3>
          </div>
          <div className="dingry-atelier-editorial__copy space-y-3 text-base leading-relaxed md:text-lg">
            <p className="dingry-atelier-editorial__body m-0 font-normal">{body}</p>
            <p className="dingry-atelier-editorial__tagline m-0 font-normal">{tagline}</p>
            <p className="dingry-atelier-editorial__surcharge m-0 text-sm font-medium tracking-wide text-[#a88420] md:text-base">
              {surchargeNote}
            </p>
          </div>
        </div>
      </section>
      <section
        id="atelier-custom-hero"
        className="dingry-gold-rule-top dingry-atelier-hero relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] overflow-hidden bg-black text-white"
        aria-labelledby="dingry-atelier-hero-title"
        style={harborStyle}
      >
        <div className="dingry-atelier-hero__stage relative flex min-h-[min(100dvh,56rem)] w-full flex-col">
          <AtelierHeroImage
            imageUrl={sectionHero.imageUrl}
            focusX={sectionHero.imageFocusX}
            focusY={sectionHero.imageFocusY}
          />
          <div className="dingry-atelier-hero__scrim pointer-events-none absolute inset-0 z-[1]" aria-hidden />
          {adminAdjust ? (
            shiftEditorOpen ? (
              <div className="pointer-events-auto absolute inset-x-3 top-3 z-[20] sm:inset-x-6 sm:top-4 lg:max-w-md">
                <BannerAdminSmartTunePanel
                  hint="Choisissez Logo ou CUSTOM · un curseur de placement."
                  modules={harborShiftModules}
                  activeId={shiftActiveKey}
                  onSelect={(id) => setShiftActiveKey(id as keyof AtelierHeroHarborShift)}
                  onSave={saveHarborShift}
                  onReset={resetHarborShift}
                  onClose={() => setShiftEditorOpen(false)}
                  saveDisabled={!shiftDirty}
                  saving={shiftStatus === "saving"}
                  saveLabel={
                    shiftStatus === "saving"
                      ? "Enregistrement…"
                      : !shiftDirty
                        ? "Fermer"
                        : shiftStatus === "error"
                          ? "Réessayer"
                          : "Enregistrer"
                  }
                />
              </div>
            ) : (
              <button
                type="button"
                className={`${ADMIN_STOREFRONT_PENCIL_BTN_CLASS} pointer-events-auto absolute right-3 top-3 z-[20] sm:right-6 sm:top-4`}
                aria-label="Régler le logo et le bouton CUSTOM du hero atelier"
                onClick={() => setShiftEditorOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </button>
            )
          ) : null}
          <div
            className={`dingry-atelier-hero__copy-static pointer-events-none absolute inset-x-0 top-12 z-[2] flex flex-col gap-2 sm:top-14 md:top-16 md:gap-3 ${ATELIER_VITRINE_COPY_SHELL_CLASS}`}
          >
            <h2
              id="dingry-atelier-hero-title"
              className="dingry-section-eyebrow dingry-atelier-hero__eyebrow gold-text dingry-typo-street m-0"
            >
              {title}
            </h2>
            <p className="max-w-xl text-base text-white/90 md:text-lg">{lead}</p>
          </div>
          <div
            id="dingry-atelier-hero-logo"
            data-dingry-inspect="atelier-hero-logo"
            className="dingry-atelier-hero__logo-block pointer-events-none absolute inset-0 z-[3]"
          >
            <div className="dingry-atelier-hero__mark-wrap dingry-atelier-hero__mark-wrap--harbor pointer-events-auto">
              <Image
                src={DINGRY_LOGO_MONDE_CITIES_SRC}
                alt=""
                aria-hidden
                width={500}
                height={500}
                priority={false}
                draggable={false}
                className="dingry-custom-banner-mark dingry-atelier-hero__mark pointer-events-auto object-contain object-left-bottom"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenCustom()}
            className="dingry-atelier-hero__cta-dock dingry-atelier-hero__cta-dock--harbor dingry-gold-pill-btn pointer-events-auto absolute z-[4] w-fit rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8b96a]"
            aria-label={cta}
          >
            <span className="gold-text">{cta}</span>
          </button>
        </div>
      </section>
    </>
  );
}

function AtelierHeroImage({
  imageUrl,
  focusX,
  focusY,
}: {
  imageUrl: string;
  focusX: number;
  focusY: number;
}) {
  const objectPosition = bannerObjectPosition(focusX, focusY);
  const isLocal = imageUrl.startsWith("/");
  return (
    <div className="dingry-atelier-hero__backdrop pointer-events-none absolute inset-0 z-0">
      {isLocal ? (
        <Image
          src={imageUrl}
          alt=""
          aria-hidden
          priority={false}
          fill
          sizes="100vw"
          loading="lazy"
          className="object-cover"
          style={{ objectPosition }}
        />
      ) : (
        <img
          src={imageUrl}
          alt=""
          aria-hidden
          decoding="async"
          loading="lazy"
          className="h-full w-full object-cover"
          style={{ objectPosition }}
        />
      )}
    </div>
  );
}
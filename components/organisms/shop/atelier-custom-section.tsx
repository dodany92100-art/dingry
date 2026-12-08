"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import Image from "next/image";
import { SlidersHorizontal } from "lucide-react";
import {
  ADMIN_STOREFRONT_PENCIL_BTN_CLASS,
} from "@/components/molecules/shop/admin-storefront-copy-panel";
import {
  adminSmartTuneSaveLabel,
  BannerAdminSmartTunePanel,
  BannerAdminTunePanelBridge,
  adminPickSurfaceClass,
  adminTuneHostClass,
  buildNumericSliderModules,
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
  ATELIER_HERO_HARBOR_SHIFT_BOUNDS,
  ATELIER_HERO_HARBOR_SHIFT_ORDER,
  ATELIER_HERO_HARBOR_SHIFT_STEP,
  isAtelierHeroHarborScaleKey,
  clampAtelierHeroHarborShift,
  DEFAULT_ATELIER_HERO_HARBOR_SHIFT,
  normalizeAtelierHeroHarborShift,
  atelierHeroHarborShiftStyle,
  type AtelierHeroHarborShift,
} from "@/lib/atelier-hero-harbor-shift";
import { DINGRY_LOGO_MONDE_CITIES_SRC } from "@/lib/dingry-brand";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";
import { AdminTuneAlignmentGuides } from "@/components/molecules/shop/admin-tune-alignment-guides";
import { DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS } from "@/lib/admin-tune-responsive-shift";
import { snapAdminTuneAxis } from "@/lib/admin-tune-snap";
import { useAtelierEditorialBlockShiftAdmin } from "@/components/organisms/shop/hooks/use-atelier-editorial-block-shift-admin";
import {
  type AtelierEditorialBlockId,
  type AtelierEditorialBlockShiftKey,
} from "@/lib/atelier-editorial-block-shift";
import { AtelierHeroVitrineAdminSpecLayer } from "@/components/molecules/shop/atelier-hero-vitrine-admin-spec-layer";

const ATELIER_HARBOR_SHIFT_KEYS = ATELIER_HERO_HARBOR_SHIFT_ORDER;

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
  const [heroSpecOpen, setHeroSpecOpen] = useState(true);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<AtelierHeroHarborShift>(DEFAULT_ATELIER_HERO_HARBOR_SHIFT);
  const shiftTouchedRef = useRef(false);
  const editorialShift = useAtelierEditorialBlockShiftAdmin(adminAdjust);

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
    const snapTarget = isAtelierHeroHarborScaleKey(key) ? 100 : 0;
    const next = {
      ...shiftRef.current,
      [key]: clampAtelierHeroHarborShift(key, snapAdminTuneAxis(value, snapTarget)),
    };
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

  const harborShiftModules = useMemo(() => {
    const labels: Record<keyof AtelierHeroHarborShift, string> = {
      logoX: "Logo ↔",
      logoY: "Logo ↕",
      logoScale: "Logo taille",
      ctaX: "CUSTOM ↔",
      ctaY: "CUSTOM ↕",
      ctaScale: "CUSTOM taille",
    };
    return buildNumericSliderModules(ATELIER_HARBOR_SHIFT_KEYS, {
      labels,
      values: harborShift,
      min: -320,
      max: 320,
      bounds: ATELIER_HERO_HARBOR_SHIFT_BOUNDS,
      step: ATELIER_HERO_HARBOR_SHIFT_STEP,
      onChange: updateHarborShift,
      formatValueLabel: (key, value, label) => {
        if (isAtelierHeroHarborScaleKey(key)) {
          return `${label} · ${value}%`;
        }
        const axis =
          key === "ctaY" || key === "logoY"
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
    });
  }, [harborShift]);

  const harborGuideAxes = useMemo(() => {
    const key = shiftActiveKey;
    const value = harborShift[key];
    if (isAtelierHeroHarborScaleKey(key)) {
      return {
        horizontal: { value, snapTo: 100, label: "taille · 100 %" },
      };
    }
    if (key.endsWith("X")) {
      return { horizontal: { value, snapTo: 0, label: "centre · 0 px" } };
    }
    if (key.endsWith("Y")) {
      return { vertical: { value, snapTo: 0, label: "centre · 0 px" } };
    }
    return {};
  }, [harborShift, shiftActiveKey]);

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

  const title = t("atelier.sectionTitle").replace(/\s*\n+\s*/g, " ").trim();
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

  const editorialPickMode = Boolean(adminAdjust && editorialShift.shiftEditorOpen);
  const editorialPickSurface = (block: AtelierEditorialBlockId, className: string) =>
    adminPickSurfaceClass(editorialPickMode, editorialShift.activeBlock === block, className);

  return (
    <>
      <section
        id="atelier-custom-editorial"
        aria-labelledby="atelier-custom-headline"
        className={cn(
          `dingry-atelier-editorial dingry-gold-rule-top bg-black text-white ${DINGRY_SECTION_SCROLL_OFFSET_CLASS} relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] pt-4 pb-8 md:pt-5 md:pb-10`,
          adminAdjust && "overflow-visible",
        )}
      >
        <div
          className={adminTuneHostClass(
            adminAdjust && editorialShift.shiftEditorOpen,
            cn(`${ATELIER_VITRINE_COPY_SHELL_CLASS} relative flex flex-col gap-5 md:gap-6`),
            editorialPickMode ? "dingry-admin-tune-host--editorial-block-pick" : undefined,
            { floatingPanel: Boolean(adminAdjust && editorialShift.shiftEditorOpen) },
          )}
        >
          {adminAdjust && editorialShift.shiftEditorOpen ? (
            <AdminTuneAlignmentGuides
              className="dingry-atelier-tune-guides"
              {...editorialShift.guideAxes}
            />
          ) : null}
          {adminAdjust ? (
            editorialShift.shiftEditorOpen ? (
              <BannerAdminTunePanelBridge dragKey="atelier-editorial-block-panel" placement="viewport">
                <BannerAdminSmartTunePanel
                  hint="3 blocs éditoriaux · repères or · aimant ±10 px"
                  modules={editorialShift.shiftModules}
                  activeId={editorialShift.activeKey}
                  onSelect={(id) =>
                    editorialShift.setActiveKey(id as AtelierEditorialBlockShiftKey)
                  }
                  onSave={editorialShift.saveShift}
                  onReset={editorialShift.resetShift}
                  onClose={() => editorialShift.setShiftEditorOpen(false)}
                  saveDisabled={!editorialShift.shiftDirty}
                  saving={editorialShift.shiftStatus === "saving"}
                  saveLabel={adminSmartTuneSaveLabel(
                    editorialShift.shiftDirty,
                    editorialShift.shiftStatus,
                  )}
                />
              </BannerAdminTunePanelBridge>
            ) : (
              <button
                type="button"
                className={`${ADMIN_STOREFRONT_PENCIL_BTN_CLASS} dingry-atelier-editorial__tune-trigger pointer-events-auto absolute top-0 right-0 z-[70] sm:right-0`}
                aria-label="Régler position et taille des textes éditoriaux atelier"
                onClick={() => editorialShift.setShiftEditorOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </button>
            )
          ) : null}
          <div className="flex flex-col gap-4 md:gap-5">
            <p className="dingry-section-eyebrow dingry-atelier-editorial__eyebrow m-0">{eyebrow}</p>
            <h3
              id="atelier-custom-headline"
              style={editorialShift.blockStyle("headline")}
              className={editorialPickSurface(
                "headline",
                cn(
                  DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS,
                  `dingry-typo-street dingry-typo-street--md ${CATALOG_SCROLL_OFFSET_CLASS} m-0 pb-3 text-white md:pb-4`,
                ),
              )}
              {...(editorialPickMode
                ? {
                    role: "button" as const,
                    tabIndex: 0,
                    onClick: () => editorialShift.selectBlock("headline"),
                    onKeyDown: (event: KeyboardEvent) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        editorialShift.selectBlock("headline");
                      }
                    },
                  }
                : {})}
            >
              {headline}
            </h3>
          </div>
          <div
            style={editorialShift.blockStyle("body")}
            className={editorialPickSurface(
              "body",
              cn(DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS, "dingry-atelier-editorial__copy space-y-3"),
            )}
            {...(editorialPickMode
              ? {
                  role: "button" as const,
                  tabIndex: 0,
                  onClick: () => editorialShift.selectBlock("body"),
                  onKeyDown: (event: React.KeyboardEvent) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      editorialShift.selectBlock("body");
                    }
                  },
                }
              : {})}
          >
            <p className="dingry-atelier-editorial__body m-0">{body}</p>
            <p className="dingry-atelier-editorial__tagline m-0">{tagline}</p>
          </div>
          <p
            style={editorialShift.blockStyle("surcharge")}
            className={editorialPickSurface(
              "surcharge",
              cn(
                DINGRY_ADMIN_TUNE_SHIFT_TARGET_CLASS,
                "dingry-atelier-editorial__surcharge m-0 text-sm font-medium tracking-wide text-[#a88420] md:text-base",
              ),
            )}
            {...(editorialPickMode
              ? {
                  role: "button" as const,
                  tabIndex: 0,
                  onClick: () => editorialShift.selectBlock("surcharge"),
                  onKeyDown: (event: React.KeyboardEvent) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      editorialShift.selectBlock("surcharge");
                    }
                  },
                }
              : {})}
          >
            {surchargeNote}
          </p>
        </div>
      </section>
      <section
        id="atelier-custom-hero"
        className={cn(
          "dingry-gold-rule-top dingry-atelier-hero relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw] bg-black text-white",
          adminAdjust ? "overflow-visible" : "overflow-hidden",
        )}
        aria-labelledby="dingry-atelier-hero-title"
        style={harborStyle}
      >
        <div
          ref={heroStageRef}
          className={adminTuneHostClass(
            adminAdjust && shiftEditorOpen,
            cn(
              "dingry-atelier-hero__stage relative flex min-h-[min(100dvh,56rem)] w-full flex-col",
              adminAdjust && "dingry-atelier-hero__stage--admin",
            ),
            undefined,
            { floatingPanel: Boolean(adminAdjust && shiftEditorOpen) },
          )}
        >
          {adminAdjust ? (
            <AtelierHeroVitrineAdminSpecLayer
              stageRef={heroStageRef}
              harborShift={harborShift}
              specOpen={heroSpecOpen}
              onToggleSpec={() => setHeroSpecOpen((open) => !open)}
            />
          ) : null}
          <AtelierHeroImage
            imageUrl={sectionHero.imageUrl}
            focusX={sectionHero.imageFocusX}
            focusY={sectionHero.imageFocusY}
          />
          <div className="dingry-atelier-hero__scrim pointer-events-none absolute inset-0 z-[1]" aria-hidden />
          {adminAdjust && shiftEditorOpen ? (
            <AdminTuneAlignmentGuides className="dingry-atelier-tune-guides" {...harborGuideAxes} />
          ) : null}
          {adminAdjust ? (
            shiftEditorOpen ? (
              <BannerAdminTunePanelBridge
                dragKey="atelier-hero-harbor-panel"
                placement="viewport"
              >
                <BannerAdminSmartTunePanel
                  hint="Logo / CUSTOM · repères or · aimant ±10 px"
                  modules={harborShiftModules}
                  activeId={shiftActiveKey}
                  onSelect={(id) => setShiftActiveKey(id as keyof AtelierHeroHarborShift)}
                  onSave={saveHarborShift}
                  onReset={resetHarborShift}
                  onClose={() => setShiftEditorOpen(false)}
                  saveDisabled={!shiftDirty}
                  saving={shiftStatus === "saving"}
                  saveLabel={adminSmartTuneSaveLabel(shiftDirty, shiftStatus)}
                />
              </BannerAdminTunePanelBridge>
            ) : (
              <button
                type="button"
                className={`${ADMIN_STOREFRONT_PENCIL_BTN_CLASS} dingry-atelier-hero__tune-trigger pointer-events-auto absolute z-[70] sm:right-6`}
                aria-label="Régler le logo et le bouton CUSTOM du hero atelier"
                onClick={() => setShiftEditorOpen(true)}
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </button>
            )
          ) : null}
          <div
            className={`dingry-atelier-hero__copy-static pointer-events-none absolute inset-x-0 top-2 z-[2] flex flex-col gap-2 sm:top-14 md:top-16 md:gap-3 ${ATELIER_VITRINE_COPY_SHELL_CLASS}`}
          >
            <h2
              id="dingry-atelier-hero-title"
              className="dingry-section-eyebrow dingry-atelier-hero__eyebrow m-0 max-w-none whitespace-nowrap"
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
"use client";

import { Pencil } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { CATALOG_BRAND_LOGO_BAND } from "@/lib/catalog-brand-logos";
import type { CatalogBrandFilter } from "@/lib/catalog-brand";
import type { Brand } from "@/lib/admin/types";
import {
  CATALOG_BRAND_LOGO_SCALE_MAX,
  CATALOG_BRAND_LOGO_SCALE_MIN,
  catalogBrandLogoCardStyle,
  clampCatalogBrandLogoScale,
  DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP,
  normalizeCatalogBrandLogoScaleMap,
  type CatalogBrandLogoScaleMap,
} from "@/lib/catalog-brand-logo-scale";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";
import styles from "./catalog-brand-logo-band.module.css";

export type CatalogBrandLogoBandProps = {
  activeBrand: CatalogBrandFilter;
  onBrandSelect: (brand: Brand) => void;
  onBrandClear: () => void;
  className?: string;
  /** Vitrine hero RTS : même grille, sans clic. */
  interactive?: boolean;
  /** Marque mise en avant (bordure or) — défaut = activeBrand. */
  highlightBrand?: Brand | null;
  /** Session admin : curseur taille logos + enregistrement. */
  adminAdjust?: boolean;
};

/** Hooks sémantiques + luxe (styles visuels → module CSS). */
export const CATALOG_BRAND_LOGO_CARD_CLASS =
  "dingry-catalog-brand-logo-card group dingry-interactive-luxe w-full min-w-0";

function scaleLabelForBrand(brand: Brand): string {
  if (brand === "ROCK THE STREET") return "Rock The Street";
  if (brand === "FYMA") return "FYMA";
  return "DINGRY";
}

/** Bande logos marques — sous la barre catégories, avant la grille. */
export function CatalogBrandLogoBand({
  activeBrand,
  onBrandSelect,
  onBrandClear,
  className,
  interactive = true,
  highlightBrand = null,
  adminAdjust = false,
}: CatalogBrandLogoBandProps) {
  const { t } = useTranslation();
  const [logoScales, setLogoScales] = useState<CatalogBrandLogoScaleMap>(DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dirty, setDirty] = useState(false);
  const [scaleEditorOpen, setScaleEditorOpen] = useState(false);
  const scaleTouchedRef = useRef(false);
  const scaleRef = useRef<CatalogBrandLogoScaleMap>(DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/shop/catalog-brand-logo-scale")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (cancelled || scaleTouchedRef.current) return;
        const next = normalizeCatalogBrandLogoScaleMap(data);
        scaleRef.current = next;
        setLogoScales(next);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const handleClick = useCallback(
    (brand: Brand) => {
      if (!interactive) return;
      if (activeBrand === brand) {
        onBrandClear();
        return;
      }
      onBrandSelect(brand);
    },
    [activeBrand, interactive, onBrandClear, onBrandSelect],
  );

  const updateBrandScale = useCallback((brand: Brand, value: number) => {
    const nextPercent = clampCatalogBrandLogoScale(value);
    scaleTouchedRef.current = true;
    const next = { ...scaleRef.current, [brand]: nextPercent };
    scaleRef.current = next;
    setLogoScales(next);
    setDirty(true);
    setSaveStatus("idle");
  }, []);

  const persistScale = useCallback(
    (payload: CatalogBrandLogoScaleMap) => {
      if (!adminAdjust) return;
      setSaveStatus("saving");
      void fetch("/api/admin/shop/catalog-brand-logo-scale", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      })
        .then((response) => {
          if (!response.ok) {
            setSaveStatus("error");
            return;
          }
          return response.json() as Promise<CatalogBrandLogoScaleMap>;
        })
        .then((saved) => {
          if (!saved) return;
          scaleRef.current = saved;
          setLogoScales(saved);
          setDirty(false);
          setSaveStatus("saved");
        })
        .catch(() => setSaveStatus("error"));
    },
    [adminAdjust],
  );

  const saveScale = useCallback(() => {
    if (!adminAdjust || saveStatus === "saving") return;
    persistScale(scaleRef.current);
  }, [adminAdjust, persistScale, saveStatus]);

  const resetScale = useCallback(() => {
    if (!adminAdjust || saveStatus === "saving") return;
    const next = { ...DEFAULT_CATALOG_BRAND_LOGO_SCALE_MAP };
    scaleTouchedRef.current = true;
    scaleRef.current = next;
    setLogoScales(next);
    setDirty(false);
    persistScale(next);
  }, [adminAdjust, persistScale, saveStatus]);

  return (
    <div
      className={cn(
        "dingry-catalog-brand-logo-band",
        styles.catalogBrandLogoBand,
        "relative mb-5 w-full py-3 md:mb-6 md:py-4",
        className,
      )}
      role="group"
      aria-label={t("catalog.brandFiltersAria")}
    >
      {adminAdjust ? (
        scaleEditorOpen ? (
        <div className="pointer-events-auto relative mb-3 space-y-3 rounded-lg border border-[#c9a227]/40 bg-black/88 p-3 sm:p-4">
          <button
            type="button"
            className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/80 text-[#c9a227]"
            aria-label="Masquer le réglage des logos marques"
            onClick={() => setScaleEditorOpen(false)}
          >
            <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          </button>
          <div className="grid gap-3 pt-6 md:grid-cols-3 md:pt-2">
            {CATALOG_BRAND_LOGO_BAND.map((item) => (
              <label
                key={item.brand}
                className="grid gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#c9a227]"
              >
                <span>
                  {scaleLabelForBrand(item.brand)} · {logoScales[item.brand]}%
                </span>
                <input
                  type="range"
                  min={CATALOG_BRAND_LOGO_SCALE_MIN}
                  max={CATALOG_BRAND_LOGO_SCALE_MAX}
                  step={1}
                  value={logoScales[item.brand]}
                  aria-label={`Taille logo ${item.label}`}
                  className="dingry-footer-shift-range"
                  onChange={(event) => updateBrandScale(item.brand, Number(event.target.value))}
                />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="h-10 min-w-28 border border-[#c9a227]/70 px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c9a227] disabled:opacity-40"
              disabled={saveStatus === "saving" || !dirty}
              onClick={() => saveScale()}
            >
              {saveStatus === "saving" ? "Enregistrement…" : saveStatus === "error" ? "Réessayer" : "Enregistrer"}
            </button>
            <button
              type="button"
              className="h-10 border border-white/25 px-4 text-[10px] uppercase tracking-[0.12em] text-white/75 disabled:opacity-40"
              disabled={saveStatus === "saving"}
              onClick={() => resetScale()}
            >
              Réinitialiser
            </button>
          </div>
        </div>
        ) : (
          <button
            type="button"
            className="pointer-events-auto absolute right-0 top-0 z-[2] inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c9a227]/50 bg-black/70 text-[#c9a227]"
            aria-label="Régler la taille des logos marques"
            onClick={() => setScaleEditorOpen(true)}
          >
            <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </button>
        )
      ) : null}

      <div className="grid w-full grid-cols-3 gap-2 sm:gap-2.5 md:gap-3">
        {CATALOG_BRAND_LOGO_BAND.map((item) => {
          const active = activeBrand === item.brand;
          const highlighted = (highlightBrand ?? activeBrand) === item.brand;
          const cardClass = cn(CATALOG_BRAND_LOGO_CARD_CLASS, styles.catalogBrandLogoCard);
          const cardStyle = catalogBrandLogoCardStyle(logoScales[item.brand]) as CSSProperties;
          const logo = (
            <span className={styles.catalogBrandLogoMark}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt=""
                decoding="async"
                draggable={false}
                className={cn(
                  "dingry-catalog-logo",
                  styles.catalogBrandLogoImg,
                  item.cutout ? styles.catalogBrandLogoImgCutout : null,
                  highlighted || !interactive ? "opacity-100" : "opacity-90 group-hover:opacity-100",
                )}
              />
            </span>
          );

          if (!interactive) {
            return (
              <div
                key={item.brand}
                aria-hidden={!highlighted}
                className={cardClass}
                style={cardStyle}
                data-active={highlighted ? "true" : undefined}
              >
                {logo}
              </div>
            );
          }

          return (
            <button
              key={item.brand}
              type="button"
              onClick={() => handleClick(item.brand)}
              aria-pressed={active}
              data-active={highlighted ? "true" : undefined}
              aria-label={item.label}
              className={cardClass}
              style={cardStyle}
            >
              {logo}
            </button>
          );
        })}
      </div>
    </div>
  );
}
"use client";

import type { CSSProperties } from "react";
import {
  ATELIER_HERO_OVERLAY_ZONES,
  ATELIER_HERO_VITRINE_EXPORT,
  atelierHeroOverlayZoneExportPx,
  atelierHeroOverlayZonePercent,
  formatAtelierHeroRectPx,
  type AtelierHeroOverlayZoneId,
} from "@/lib/atelier-hero-vitrine-overlay-spec";
import { ADMIN_CRM_EYEBROW } from "@/components/organisms/admin/admin-crm-field-styles";

const ZONE_ACCENT: Record<AtelierHeroOverlayZoneId, string> = {
  title: "border-amber-300/55 bg-amber-400/10",
  lead: "border-white/40 bg-white/5",
  cta: "border-[#d8b96a]/55 bg-[#d8b96a]/8",
  logo: "border-violet-300/50 bg-violet-400/10",
};

export function AtelierHeroOverlayGuide() {
  const { widthPx, heightPx, referenceWidthPx, referenceHeightPx } = ATELIER_HERO_VITRINE_EXPORT;

  return (
    <div className="mt-4 space-y-3">
      <p className={ADMIN_CRM_EYEBROW}>
        Motto + overlays vitrine (pixels prêts · ref. {referenceWidthPx}×{referenceHeightPx} → export{" "}
        {widthPx}×{heightPx})
      </p>
      <p className="text-[9px] leading-relaxed tracking-[0.06em] text-white/35">
        Cadres sur l&apos;aperçu = zones réservées texte / logo / CUSTOM (overlays CSS, pas dans le fichier image).
        Centre libre pour le flat-lay villes.
      </p>
      <ul className="space-y-2 text-[10px] leading-relaxed text-white/60">
        {ATELIER_HERO_OVERLAY_ZONES.map((zone) => {
          const exp = atelierHeroOverlayZoneExportPx(zone.rect1440);
          return (
            <li
              key={zone.id}
              className="rounded border border-white/10 bg-black/35 px-3 py-2 font-mono text-[9px] sm:text-[10px]"
            >
              <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.14em] text-white/75">
                {zone.label}
              </span>
              <p className="mt-1 font-sans text-[10px] normal-case tracking-normal text-white/85">
                « {zone.content} »
              </p>
              <p className="mt-1 text-white/45">
                {referenceWidthPx}×{referenceHeightPx} : {formatAtelierHeroRectPx(zone.rect1440)}
              </p>
              <p className="text-white/45">
                Export {widthPx}×{heightPx} : {formatAtelierHeroRectPx(exp)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Calque repères % sur l&apos;aperçu focal (ratio hero desktop). */
export function AtelierHeroOverlayPreviewMarks() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden>
      {ATELIER_HERO_OVERLAY_ZONES.map((zone) => {
        const style = atelierHeroOverlayZonePercent(zone.rect1440) as CSSProperties;
        return (
          <span
            key={zone.id}
            className={`absolute box-border border border-dashed ${ZONE_ACCENT[zone.id]}`}
            style={style}
            title={`${zone.label}: ${zone.content}`}
          />
        );
      })}
    </div>
  );
}
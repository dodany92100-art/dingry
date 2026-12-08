"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import type { AtelierHeroHarborShift } from "@/lib/atelier-hero-harbor-shift";
import {
  ATELIER_HERO_OVERLAY_ZONES,
  ATELIER_HERO_VITRINE_COPY_FR,
  ATELIER_HERO_VITRINE_EXPORT,
  atelierHeroOverlayZoneExportPx,
  atelierHeroOverlayZoneLivePx,
  atelierHeroOverlayZonePercent,
  formatAtelierHeroRectPx,
  type AtelierHeroOverlayZoneId,
} from "@/lib/atelier-hero-vitrine-overlay-spec";

const ZONE_BORDER: Record<AtelierHeroOverlayZoneId, string> = {
  title: "border-amber-300/70 bg-amber-400/10",
  lead: "border-white/45 bg-white/5",
  cta: "border-[#d8b96a]/70 bg-[#d8b96a]/10",
  logo: "border-violet-300/60 bg-violet-400/10",
};

const ZONE_LABEL: Record<AtelierHeroOverlayZoneId, string> = {
  title: "bg-black/65 text-amber-100/95",
  lead: "bg-black/65 text-white/90",
  cta: "bg-black/65 text-[#f4e4a8]",
  logo: "bg-black/65 text-violet-100/95",
};

type Props = {
  stageRef: RefObject<HTMLDivElement | null>;
  harborShift: AtelierHeroHarborShift;
  specOpen: boolean;
  onToggleSpec: () => void;
};

export function AtelierHeroVitrineAdminSpecLayer({ stageRef, harborShift, specOpen, onToggleSpec }: Props) {
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const read = () => {
      setStageSize({ w: el.clientWidth, h: el.clientHeight });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageRef]);

  const { widthPx, heightPx, referenceWidthPx, referenceHeightPx } = ATELIER_HERO_VITRINE_EXPORT;
  const stageLabel = stageSize.w > 0 ? `${stageSize.w}×${stageSize.h}` : "…";

  return (
    <>
      <button
        type="button"
        onClick={onToggleSpec}
        className="pointer-events-auto absolute bottom-3 left-3 z-[65] rounded-full border border-white/25 bg-black/75 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/85 backdrop-blur-sm transition hover:border-white/40"
        aria-pressed={specOpen}
      >
        {specOpen ? "Masquer repères px" : "Motto · pixels prêts"}
      </button>

      {specOpen ? (
        <>
          <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden>
            {ATELIER_HERO_OVERLAY_ZONES.map((zone) => {
              const box = atelierHeroOverlayZonePercent(zone.rect1440) as CSSProperties;
              const caption =
                zone.id === "logo"
                  ? `${zone.label} · ${ATELIER_HERO_VITRINE_COPY_FR.logoMotto}`
                  : `${zone.label} · ${zone.content}`;
              return (
                <div
                  key={zone.id}
                  className={`absolute box-border border border-dashed ${ZONE_BORDER[zone.id]}`}
                  style={box}
                >
                  <span
                    className={`absolute left-0 top-0 max-w-[min(100%,15rem)] px-1 py-0.5 text-[8px] font-medium leading-tight tracking-[0.04em] ${ZONE_LABEL[zone.id]}`}
                  >
                    {caption}
                  </span>
                </div>
              );
            })}
          </div>

          <aside
            className="pointer-events-auto absolute right-3 top-14 z-[65] max-h-[min(52vh,24rem)] w-[min(92vw,18rem)] overflow-y-auto rounded-lg border border-white/15 bg-[#0a0a0a]/92 p-3 text-[9px] leading-relaxed text-white/70 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md"
            aria-label="Repères hero atelier pixels prêts"
          >
            <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-white/45">
              Hero · {stageLabel} px (live)
            </p>
            <p className="mt-1 text-white/50">
              Export {widthPx}×{heightPx} · ref. {referenceWidthPx}×{referenceHeightPx}
            </p>
            <p className="mt-2 border-t border-white/10 pt-2 font-sans text-[10px] text-white/85">
              <span className="block text-[8px] uppercase tracking-[0.12em] text-amber-200/80">Titre</span>
              {ATELIER_HERO_VITRINE_COPY_FR.title}
            </p>
            <p className="mt-1 font-sans text-[10px] text-white/85">
              <span className="block text-[8px] uppercase tracking-[0.12em] text-white/45">Chapô</span>
              {ATELIER_HERO_VITRINE_COPY_FR.lead}
            </p>
            <p className="mt-1 font-sans text-[10px] text-white/85">
              <span className="block text-[8px] uppercase tracking-[0.12em] text-[#d8b96a]/90">CTA</span>
              {ATELIER_HERO_VITRINE_COPY_FR.cta}
            </p>
            <p className="mt-1 font-sans text-[10px] text-white/85">
              <span className="block text-[8px] uppercase tracking-[0.12em] text-violet-200/80">Logo · motto</span>
              {ATELIER_HERO_VITRINE_COPY_FR.logoMotto}
            </p>
            <ul className="mt-2 space-y-1.5 border-t border-white/10 pt-2 font-mono text-[8px]">
              {ATELIER_HERO_OVERLAY_ZONES.map((zone) => {
                const live =
                  stageSize.w > 0
                    ? atelierHeroOverlayZoneLivePx(zone.rect1440, stageSize.w, stageSize.h)
                    : zone.rect1440;
                const exp = atelierHeroOverlayZoneExportPx(zone.rect1440);
                return (
                  <li key={zone.id}>
                    <span className="font-sans font-semibold uppercase tracking-[0.1em] text-white/55">
                      {zone.label}
                    </span>
                    <div className="text-white/45">live {formatAtelierHeroRectPx(live)}</div>
                    <div className="text-white/35">export {formatAtelierHeroRectPx(exp)}</div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 border-t border-white/10 pt-2 text-[8px] text-white/40">
              Logo shift · X {harborShift.logoX}px · Y {harborShift.logoY}px · {harborShift.logoScale}%
            </p>
          </aside>
        </>
      ) : null}
    </>
  );
}
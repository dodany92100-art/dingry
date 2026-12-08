/**
 * Repères hero atelier (#atelier-custom-hero) — fichier source & overlays vitrine.
 * Référence desktop : viewport 1440×776 px (encart observé en prod / preview).
 * Export conseillé : 2400×1200 px (ratio 2:1, bord long max 2400 CRM).
 */

export const ATELIER_HERO_VITRINE_EXPORT = {
  widthPx: 2400,
  heightPx: 1200,
  ratioLabel: "2:1",
  referenceWidthPx: 1440,
  referenceHeightPx: 776,
} as const;

/** Textes affichés par la vitrine (FR — i18n `atelier.*` / `atelier.banner.cta`). */
export const ATELIER_HERO_VITRINE_COPY_FR = {
  title: "À chaque ville sa DINGRY",
  lead: "Personnalise ta pièce avec le nom de ta ville",
  cta: "CUSTOM",
  logoFile: "/dingry-logo-monde-cities.png",
  /** Légende sur l’emblème globe (anneau). */
  logoMotto: "À CHAQUE VILLE SA DINGRY",
  logoRole: "Badge globe villes (overlay PNG, réglable curseurs admin sur la boutique)",
} as const;

export type AtelierHeroOverlayZoneId = "title" | "lead" | "cta" | "logo";

export type AtelierHeroOverlayZone = {
  id: AtelierHeroOverlayZoneId;
  label: string;
  /** Texte vitrine ou asset */
  content: string;
  /** Zone à laisser lisible sur le visuel (réf. 1440×776, origine haut-gauche). */
  rect1440: { x: number; y: number; w: number; h: number };
};

const { referenceWidthPx: REF_W, referenceHeightPx: REF_H } = ATELIER_HERO_VITRINE_EXPORT;
const { widthPx: EXP_W, heightPx: EXP_H } = ATELIER_HERO_VITRINE_EXPORT;

function scaleRect(rect: { x: number; y: number; w: number; h: number }) {
  const sx = EXP_W / REF_W;
  const sy = EXP_H / REF_H;
  return {
    x: Math.round(rect.x * sx),
    y: Math.round(rect.y * sy),
    w: Math.round(rect.w * sx),
    h: Math.round(rect.h * sy),
  };
}

/** Zones UI à ne pas masquer (flat-lay villes : garder le centre pour les pièces). */
export const ATELIER_HERO_OVERLAY_ZONES: readonly AtelierHeroOverlayZone[] = [
  {
    id: "title",
    label: "Titre or",
    content: ATELIER_HERO_VITRINE_COPY_FR.title,
    rect1440: { x: 24, y: 52, w: 640, h: 80 },
  },
  {
    id: "lead",
    label: "Chapô",
    content: ATELIER_HERO_VITRINE_COPY_FR.lead,
    rect1440: { x: 24, y: 132, w: 520, h: 56 },
  },
  {
    id: "cta",
    label: "Bouton",
    content: ATELIER_HERO_VITRINE_COPY_FR.cta,
    rect1440: { x: 101, y: 365, w: 248, h: 64 },
  },
  {
    id: "logo",
    label: "Badge logo",
    content: `${ATELIER_HERO_VITRINE_COPY_FR.logoMotto} · ${ATELIER_HERO_VITRINE_COPY_FR.logoFile}`,
    rect1440: { x: 192, y: 555, w: 168, h: 168 },
  },
] as const;

export function atelierHeroOverlayZoneLivePx(
  rect1440: { x: number; y: number; w: number; h: number },
  stageWidth: number,
  stageHeight: number,
) {
  if (stageWidth < 1 || stageHeight < 1) return rect1440;
  const sx = stageWidth / REF_W;
  const sy = stageHeight / REF_H;
  return {
    x: Math.round(rect1440.x * sx),
    y: Math.round(rect1440.y * sy),
    w: Math.round(rect1440.w * sx),
    h: Math.round(rect1440.h * sy),
  };
}

export function atelierHeroOverlayZonePercent(rect: { x: number; y: number; w: number; h: number }) {
  return {
    left: `${(rect.x / REF_W) * 100}%`,
    top: `${(rect.y / REF_H) * 100}%`,
    width: `${(rect.w / REF_W) * 100}%`,
    height: `${(rect.h / REF_H) * 100}%`,
  };
}

export function atelierHeroOverlayZoneExportPx(rect1440: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return scaleRect(rect1440);
}

export function formatAtelierHeroRectPx(rect: { x: number; y: number; w: number; h: number }) {
  return `x ${rect.x} · y ${rect.y} · ${rect.w}×${rect.h} px`;
}
import { isLookbookVideoUrl } from "@/lib/lookbook-moodboard";

/** Cadre téléphone 9:16 (hors matrice collage · voir `LOOKBOOK_MATRIX_SLOT_COUNT`). */
export const LOOKBOOK_PHONE_COLLAGE_SLOT_ID = "00";

/** Vitrine lookbook · formats vidéo légers (cadres petits, max 3 clips en page). */
export const LOOKBOOK_VIDEO_GUIDANCE = {
  container: "MP4 (H.264) ou WebM · court (3–12 s) · boucle",
  phoneEncart: "Cadre #00 · 9:16 · cible 720×1280 · ≤ 4 Mo · ≤ 2,5 Mbit/s",
  collageEncart: "Cadres #06/#16 (9:16 réservés) · 540×960 · ≤ 2 Mo",
  collagePhoto: "WebP CRM · 8 Mo max · bord long ≤ 2400 px",
} as const;

/** Identifiant stable vitrine/CRM · `slotIndex` 0 → `01`, … */
export function formatLookbookCollageSlotId(slotIndex: number): string {
  const oneBased = Math.floor(slotIndex) + 1;
  return String(Math.max(1, oneBased)).padStart(2, "0");
}

export function lookbookCollageSlotBadgeLabel(slotId: string): string {
  return `#${slotId}`;
}

/** Admin vitrine uniquement · type média (P/V). */
export function lookbookCollageSlotAdminBadgeLabel(slotId: string, mediaUrl?: string | null): string {
  const base = lookbookCollageSlotBadgeLabel(slotId);
  if (!mediaUrl?.trim()) return base;
  return `${base} · ${isLookbookVideoUrl(mediaUrl) ? "V" : "P"}`;
}

/** Deep-link CRM · onglet Lookbook + cadre ciblé. */
export function lookbookAdminCollageSlotHref(slotId: string, slideId?: string | null): string {
  const params = new URLSearchParams({
    tab: "vitrine",
    section: "lookbook",
    lookbookSlot: slotId,
  });
  if (slideId) params.set("lookbookSlide", slideId);
  return `/admin?${params.toString()}`;
}
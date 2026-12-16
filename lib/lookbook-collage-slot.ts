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

/** Rang CRM (1, 2, 3…) par `slide.id` · même ordre que `/api/lookbook`. */
export function lookbookCrmListNumberBySlideId<T extends { id: string }>(
  orderedSlides: readonly T[],
): Map<string, number> {
  const map = new Map<string, number>();
  orderedSlides.forEach((slide, index) => {
    map.set(slide.id, index + 1);
  });
  return map;
}

/** Pastille admin vitrine · alignée sur la liste CRM. */
export function lookbookCrmListAdminBadgeLabel(listNumber: number, mediaUrl?: string | null): string {
  const base = String(listNumber);
  if (!mediaUrl?.trim()) return base;
  return `${base} · ${isLookbookVideoUrl(mediaUrl) ? "V" : "P"}`;
}

/** Identifiant stable moodboard (data-slot-id) · `slotIndex` 0 → `01`, … */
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

/** Deep-link CRM · onglet Lookbook + visuel ciblé (numéro liste = vitrine admin). */
export function lookbookAdminCollageSlotHref(crmListNumber: number, slideId: string): string {
  const params = new URLSearchParams({
    tab: "vitrine",
    section: "lookbook",
    lookbookList: String(crmListNumber),
    lookbookSlide: slideId,
  });
  return `/admin?${params.toString()}`;
}
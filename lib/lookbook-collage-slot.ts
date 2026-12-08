/** Cadre téléphone 9:16 (hors matrice 22 cases collage). */
export const LOOKBOOK_PHONE_COLLAGE_SLOT_ID = "00";

/** Identifiant stable vitrine/CRM · `slotIndex` 0 → `01`, … */
export function formatLookbookCollageSlotId(slotIndex: number): string {
  const oneBased = Math.floor(slotIndex) + 1;
  return String(Math.max(1, oneBased)).padStart(2, "0");
}

export function lookbookCollageSlotBadgeLabel(slotId: string): string {
  return `#${slotId}`;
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